// Hero sahnesi: açılışta bloklar tek noktadan patlayıp dağılır (kafandaki işler),
// kaydırdıkça dört şeritli bir güne oturur, sonra LifeOS logosundaki L'ye çakılır.
// Kilitlenme anında şok dalgası, kıvılcım ve kısa sarsıntı. Düz three.js; sayfa
// açılışını yavaşlatmasın diye Hero bu dosyayı dinamik import ile yükler.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export interface BlockScene {
  setProgress: (p: number) => void
  setPointer: (x: number, y: number) => void
  dispose: () => void
}

// Logo ölçüleri: apps/mobile/assets/brand/logo-mark.svg (120 birimlik kare).
// Üstten alta: Planlama, Antrenman, Beslenme; yatay ayak Görevler.
// cols x rows: o alanın dağınık halde kaç bloğa bölündüğü.
const SEGMENTS = [
  { x: 31, y: 14.5, w: 33, h: 22, cols: 3, rows: 2, top: '#1BBEF4', bottom: '#159DCA' },
  { x: 31, y: 39.5, w: 33, h: 15, cols: 3, rows: 1, top: '#FD8B4B', bottom: '#DF6711' },
  { x: 31, y: 57.5, w: 33, h: 21, cols: 3, rows: 2, top: '#1CCF6D', bottom: '#15AB59' },
  { x: 31, y: 81.5, w: 66, h: 19, cols: 6, rows: 2, top: '#9BA5FD', bottom: '#787EFC' },
] as const

const UNIT = 0.095 // logo birimi -> dünya birimi
const LOGO_CX = 64
const LOGO_CY = 57.5
const LOGO_H = 86 * UNIT
const LANE_SPAN = 11
const CAM_Z = 24
const FOV = 30
// Logo şeritleri sırayla iner; Görevler ayağı en son ve sert çakılır.
const LOGO_START = [0.52, 0.56, 0.6, 0.69] as const
const LOGO_DUR = [0.1, 0.1, 0.1, 0.07] as const
/** Bu ilerlemede L tamamlanır ve çarpma efekti tetiklenir. Hero metni de buna göre zamanlanır. */
export const LOCK_AT = 0.78
const SPARKS = 56

interface Pose {
  pos: THREE.Vector3
  rot: THREE.Quaternion
  scale: THREE.Vector3
}

interface Block {
  chaos: Pose
  day: Pose
  logo: Pose
  lane: number
  index: number
  phase: number
  spinAxis: THREE.Vector3
  introDelay: number
  color: THREE.Color
  logoColor: THREE.Color
  push: THREE.Vector3
  label: HTMLElement | null
  // Şeritteki etiket sırası; dar ekranda yalnız her şeridin ilk etiketi görünür.
  labelRank: number
}

// Her yüklemede aynı dağılım.
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
// Hedefi biraz aşıp geri oturur: blokların "yerine oturma" hissi buradan.
const back = (t: number, s = 1.9) => {
  const u = t - 1
  return 1 + (s + 1) * u * u * u + s * u * u
}
const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

function buildBlocks(labels: readonly (readonly string[])[]): Block[] {
  const rand = rng(7)
  const blocks: Block[] = []
  const flat = new THREE.Quaternion()

  SEGMENTS.forEach((seg, lane) => {
    const count = seg.cols * seg.rows
    const logoColor = new THREE.Color(seg.top).lerp(new THREE.Color(seg.bottom), 0.5)
    // Şerit dolu ama taşmasın: toplam genişlik şeridin %82'sine sıkıştırılır.
    const raw = Array.from({ length: count }, () => 0.6 + rand() * 1.3)
    const fit = Math.min(1, (LANE_SPAN * 0.82) / raw.reduce((a, b) => a + b, 0))
    const widths = raw.map((w) => w * fit)
    const total = widths.reduce((a, b) => a + b, 0)
    const gap = (LANE_SPAN - total) / (count + 1)
    let cursor = -LANE_SPAN / 2 + gap
    const laneLabels = labels[lane] ?? []

    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / seg.cols)
      const w = widths[i] ?? 1
      const day: Pose = {
        pos: new THREE.Vector3(cursor + w / 2, 2.4 - lane * 1.6, 0),
        rot: flat.clone(),
        scale: new THREE.Vector3(w, 1.05, 0.6),
      }
      cursor += w + gap

      const chaos: Pose = {
        pos: new THREE.Vector3(-4.5 + rand() * 10, (rand() - 0.5) * 8.5, (rand() - 0.5) * 6),
        rot: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI)),
        scale: new THREE.Vector3(0.7 + rand() * 1.5, 0.5 + rand() * 0.5, 0.55),
      }
      const logo: Pose = {
        pos: new THREE.Vector3((seg.x + seg.w / 2 - LOGO_CX) * UNIT, -(seg.y + seg.h / 2 - LOGO_CY) * UNIT, 0),
        rot: flat.clone(),
        scale: new THREE.Vector3(seg.w * UNIT, seg.h * UNIT, 1.1),
      }

      // Etiketler şeride yayılır: 12 bloklu şeritte 5 etiket 0, 2, 4, 7, 9'a düşer.
      const k = laneLabels.findIndex((_, j) => Math.floor((j * count) / laneLabels.length) === i)
      const label = k >= 0 ? makeLabel(laneLabels[k] ?? '', seg.top) : null

      const t = seg.rows > 1 ? r / (seg.rows - 1) : 0.5
      blocks.push({
        chaos,
        day,
        logo,
        lane,
        index: i,
        phase: rand() * Math.PI * 2,
        spinAxis: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
        introDelay: rand() * 0.25,
        color: new THREE.Color(seg.top).lerp(new THREE.Color(seg.bottom), t),
        logoColor,
        push: new THREE.Vector3(),
        label,
        labelRank: k,
      })
    }
  })
  return blocks
}

function makeLabel(text: string, color: string) {
  const el = document.createElement('div')
  el.style.cssText =
    'position:absolute;left:0;top:0;display:flex;align-items:center;gap:6px;white-space:nowrap;' +
    'padding:5px 11px 5px 9px;border-radius:999px;font:600 12px/1 ui-sans-serif,system-ui,sans-serif;' +
    'color:#f4f4f6;background:rgba(16,16,20,.78);border:1px solid rgba(255,255,255,.1);' +
    'backdrop-filter:blur(6px);box-shadow:0 6px 20px rgba(0,0,0,.25);opacity:0;will-change:transform,opacity'
  const dot = document.createElement('span')
  dot.style.cssText = `width:7px;height:7px;border-radius:999px;background:${color}`
  el.append(dot, document.createTextNode(text))
  return el
}

export function mountBlockScene(host: HTMLElement, labels: readonly (readonly string[])[]): BlockScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  // Canvas'ın CSS boyutu host'a eşit olmalı; yoksa ekran ölçeği (DPR) kadar büyük çizilir,
  // sahne sağa ve aşağı kayar, HTML etiketleri bloklardan kopar.
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
  host.appendChild(renderer.domElement)

  const labelLayer = document.createElement('div')
  labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'
  host.appendChild(labelLayer)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  camera.position.set(0, 0, CAM_Z)

  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2a35, 1.6))
  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(6, 9, 12)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xffffff, 0.8)
  rim.position.set(-8, -4, 6)
  scene.add(rim)

  const blocks = buildBlocks(labels)
  blocks.forEach((b) => b.label && labelLayer.appendChild(b.label))
  const geometry = new RoundedBoxGeometry(1, 1, 1, 4, 0.14)
  const material = new THREE.MeshPhysicalMaterial({
    roughness: 0.38,
    metalness: 0,
    clearcoat: 0.5,
    clearcoatRoughness: 0.35,
    emissive: 0xffffff,
    emissiveIntensity: 0,
  })
  const mesh = new THREE.InstancedMesh(geometry, material, blocks.length)
  blocks.forEach((b, i) => mesh.setColorAt(i, b.color))

  const group = new THREE.Group()
  group.add(mesh)
  scene.add(group)

  // Kilitlenme efektleri: iki halka şok dalgası ve L'den saçılan küçük bloklar.
  const ringGeo = new THREE.RingGeometry(0.97, 1, 128)
  const rings = [0xffffff, 0x9ba5fd].map((c) => {
    const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false }))
    m.position.z = -1
    group.add(m)
    return m
  })
  const sparkMat = new THREE.MeshStandardMaterial({ roughness: 0.4 })
  const sparks = new THREE.InstancedMesh(geometry, sparkMat, SPARKS)
  const sparkRand = rng(11)
  const sparkPos = Array.from({ length: SPARKS }, () => new THREE.Vector3())
  const sparkVel = Array.from({ length: SPARKS }, () => new THREE.Vector3())
  const sparkSize = Array.from({ length: SPARKS }, () => 0.12 + sparkRand() * 0.22)
  for (let i = 0; i < SPARKS; i++) {
    const seg = SEGMENTS[i % SEGMENTS.length]!
    sparks.setColorAt(i, new THREE.Color(seg.top))
  }
  group.add(sparks)

  let progress = 0
  let pointerX = 0
  let pointerY = 0
  let hasPointer = false
  let tiltX = 0
  let tiltY = 0
  let visible = true
  let width = 1
  let height = 1
  let impact = 0
  let locked = false

  const tmpPos = new THREE.Vector3()
  const tmpRot = new THREE.Quaternion()
  const spin = new THREE.Quaternion()
  const tmpScale = new THREE.Vector3()
  const matrix = new THREE.Matrix4()
  const tmpColor = new THREE.Color()
  const pointerLocal = new THREE.Vector3()
  const away = new THREE.Vector3()
  const world = new THREE.Vector3()
  const clock = new THREE.Clock()

  function resize() {
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(host)

  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true
  })
  io.observe(host)

  function fire() {
    impact = 1
    for (let i = 0; i < SPARKS; i++) {
      // L'nin çevresinden dışarı: dikey kol ve yatay ayak üzerinde rastgele noktalar.
      const onFoot = sparkRand() < 0.45
      const x = onFoot ? -3.1 + sparkRand() * 6.3 : -3.1 + sparkRand() * 3.1
      const y = onFoot ? -3.1 - sparkRand() * 1 : -2 + sparkRand() * 6
      sparkPos[i]!.set(x, y, (sparkRand() - 0.5) * 1.5)
      const dir = new THREE.Vector3(x, y + 0.6, (sparkRand() - 0.5) * 2).normalize()
      sparkVel[i]!.copy(dir.multiplyScalar(7 + sparkRand() * 9))
    }
  }

  function layout() {
    const visH = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const visW = visH * camera.aspect
    const narrow = camera.aspect < 0.95
    const chaos = narrow ? { x: 0, y: -visH * 0.3, s: Math.min(0.6, visW / 16) } : { x: visW * 0.18, y: -0.2, s: 1 }
    const day = { x: 0, y: 0.5, s: Math.min(0.9, (visW * 0.84) / LANE_SPAN) }
    // L ekranın üst yarısında durur; alttaki kilit başlığına yer kalır.
    const logo = { x: 0, y: visH * 0.14, s: Math.min((visH * 0.42) / LOGO_H, (visW * 0.55) / (66 * UNIT)) }
    const gA = smooth(0.05, 0.3, progress)
    const gL = smooth(0.5, 0.7, progress)
    const mix = (k: 'x' | 'y' | 's') => THREE.MathUtils.lerp(THREE.MathUtils.lerp(chaos[k], day[k], gA), logo[k], gL)
    group.position.set(mix('x'), mix('y'), 0)
    group.scale.setScalar(mix('s') * (1 + 0.09 * impact))
    return { visW, visH, narrow }
  }

  function frame() {
    if (!visible || document.hidden) return
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime
    impact *= Math.exp(-dt * 3.2)

    if (progress >= LOCK_AT && !locked) {
      locked = true
      fire()
    } else if (progress < LOCK_AT - 0.04) {
      locked = false
    }

    const { visW, visH, narrow } = layout()
    tiltX += (pointerY * 0.18 - tiltX) * 0.06
    tiltY += (pointerX * 0.3 - tiltY) * 0.06
    const dayTilt = smooth(0.1, 0.35, progress) * (1 - smooth(0.5, 0.72, progress))
    group.rotation.x = -0.3 * dayTilt + tiltX
    group.rotation.y = 0.26 * dayTilt + tiltY + Math.sin(t * 0.25) * 0.05 * (1 - dayTilt)
    camera.position.x = Math.sin(t * 71) * 0.18 * impact * impact
    camera.position.y = Math.cos(t * 53) * 0.14 * impact * impact
    group.updateMatrixWorld()

    // İmleç dağınık blokları iter; düzene girdikçe etkisi kaybolur.
    // Fare hiç kıpırdamadıysa (dokunmatik, ilk açılış) itme yok.
    if (hasPointer) {
      pointerLocal.set((pointerX * visW) / 2, (-pointerY * visH) / 2, 0)
      group.worldToLocal(pointerLocal)
    } else {
      pointerLocal.set(1e4, 1e4, 0)
    }

    blocks.forEach((b, i) => {
      const intro = clamp01((t - 0.1 - b.introDelay) / 1.1)
      const burst = back(intro, 1.4)
      const aRaw = clamp01((progress - (0.06 + b.lane * 0.035 + b.index * 0.01)) / 0.2)
      const start = (LOGO_START[b.lane] ?? 0.6) + b.index * 0.004
      const lRaw = clamp01((progress - start) / (LOGO_DUR[b.lane] ?? 0.1))
      const a = back(aRaw)
      const l = b.lane === 3 ? back(lRaw, 2.6) : back(lRaw)

      tmpPos.copy(b.chaos.pos).multiplyScalar(burst).lerp(b.day.pos, a).lerp(b.logo.pos, l)
      spin.setFromAxisAngle(b.spinAxis, (1 - expoOut(intro)) * 7)
      tmpRot.copy(b.chaos.rot).multiply(spin).slerp(b.day.rot, clamp01(a)).slerp(b.logo.rot, clamp01(l))
      tmpScale.lerpVectors(b.chaos.scale, b.day.scale, a).lerp(b.logo.scale, l).multiplyScalar(Math.max(0.001, burst))

      const drift = 1 - clamp01(aRaw * 1.4)
      tmpPos.y += Math.sin(t * 0.7 + b.phase) * 0.35 * drift
      tmpPos.x += Math.cos(t * 0.5 + b.phase) * 0.2 * drift

      away.copy(tmpPos).sub(pointerLocal).setZ(0)
      const d = away.length()
      const force = d < 3 ? Math.pow(1 - d / 3, 2) * 2.2 * drift : 0
      b.push.lerp(away.normalize().multiplyScalar(force), 0.08)
      tmpPos.add(b.push)

      matrix.compose(tmpPos, tmpRot, tmpScale)
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, tmpColor.lerpColors(b.color, b.logoColor, clamp01(l)))

      if (b.label) {
        world.copy(tmpPos).applyMatrix4(group.matrixWorld).project(camera)
        const x = ((world.x + 1) / 2) * width
        const y = ((1 - world.y) / 2) * height
        const op = expoOut(clamp01((t - 0.6 - b.introDelay) / 0.6)) * (1 - smooth(0, 0.45, aRaw))
        b.label.style.opacity = world.z < 1 && !(narrow && b.labelRank > 0) ? op.toFixed(3) : '0'
        b.label.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-180%)`
      }
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    material.emissiveIntensity = 0.45 * impact * impact

    rings.forEach((ring, k) => {
      const grow = 1 - Math.pow(impact, k === 0 ? 1 : 0.6)
      ring.scale.setScalar(3 + grow * (k === 0 ? 14 : 9))
      ;(ring.material as THREE.MeshBasicMaterial).opacity = impact * (k === 0 ? 0.55 : 0.4)
    })
    for (let i = 0; i < SPARKS; i++) {
      const p = sparkPos[i]!
      const v = sparkVel[i]!
      p.addScaledVector(v, dt)
      v.multiplyScalar(Math.exp(-dt * 2.4))
      v.y -= 6 * dt
      const s = (sparkSize[i] ?? 0.2) * Math.min(1, impact * 1.6)
      tmpScale.setScalar(Math.max(0.001, s))
      spin.setFromAxisAngle(blocks[i % blocks.length]!.spinAxis, t * 4 + i)
      matrix.compose(p, spin, tmpScale)
      sparks.setMatrixAt(i, matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
    sparks.visible = impact > 0.01

    renderer.render(scene, camera)
  }
  renderer.setAnimationLoop(frame)

  return {
    setProgress: (p) => {
      progress = p
    },
    setPointer: (x, y) => {
      hasPointer = true
      pointerX = x
      pointerY = y
    },
    dispose: () => {
      renderer.setAnimationLoop(null)
      ro.disconnect()
      io.disconnect()
      geometry.dispose()
      ringGeo.dispose()
      material.dispose()
      sparkMat.dispose()
      rings.forEach((r) => (r.material as THREE.Material).dispose())
      mesh.dispose()
      sparks.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      labelLayer.remove()
    },
  }
}
