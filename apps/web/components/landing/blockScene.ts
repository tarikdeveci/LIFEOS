// Hero sahnesi: dağınık zaman blokları kaydırdıkça önce dört şeritli bir güne,
// sonra LifeOS logosundaki L'ye dizilir. Düz three.js; sayfa açılışını
// yavaşlatmasın diye Hero bu dosyayı dinamik import ile yükler.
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

interface Pose {
  pos: THREE.Vector3
  rot: THREE.Quaternion
  scale: THREE.Vector3
}

interface Block {
  chaos: Pose
  day: Pose
  logo: Pose
  delay: number
  phase: number
  color: THREE.Color
  logoColor: THREE.Color
}

// Her yüklemede aynı dağılım: sahne sunucu ve istemcide değil ama
// tekrar açılışta da aynı görünsün.
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function buildBlocks(): Block[] {
  const rand = rng(7)
  const blocks: Block[] = []
  const flat = new THREE.Quaternion()

  SEGMENTS.forEach((seg, lane) => {
    const count = seg.cols * seg.rows
    // Logoda bir alanın bütün blokları tek parçada birleşir: logo-mark.svg'deki dikdörtgen.
    const logoColor = new THREE.Color(seg.top).lerp(new THREE.Color(seg.bottom), 0.5)
    // Gün şeridi: bloklar soldan sağa saat sırasıyla, genişlikleri farklı.
    const widths = Array.from({ length: count }, () => 0.6 + rand() * 1.3)
    const total = widths.reduce((a, b) => a + b, 0)
    const laneSpan = 11
    const laneGap = (laneSpan - total) / (count + 1)
    let cursor = -laneSpan / 2 + laneGap

    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / seg.cols)
      const logo: Pose = {
        pos: new THREE.Vector3((seg.x + seg.w / 2 - LOGO_CX) * UNIT, -(seg.y + seg.h / 2 - LOGO_CY) * UNIT, 0),
        rot: flat.clone(),
        scale: new THREE.Vector3(seg.w * UNIT, seg.h * UNIT, 1.1),
      }

      const w = widths[i] ?? 1
      const day: Pose = {
        pos: new THREE.Vector3(cursor + w / 2, 2.4 - lane * 1.6, 0),
        rot: flat.clone(),
        scale: new THREE.Vector3(w, 1.05, 0.6),
      }
      cursor += w + laneGap

      const chaos: Pose = {
        pos: new THREE.Vector3((rand() - 0.5) * 11, (rand() - 0.5) * 8, (rand() - 0.5) * 6),
        rot: new THREE.Quaternion().setFromEuler(
          new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI),
        ),
        scale: new THREE.Vector3(0.7 + rand() * 1.5, 0.5 + rand() * 0.5, 0.55),
      }

      // Logodaki gibi hafif dikey ton geçişi: üst satır açık, alt satır koyu.
      const t = seg.rows > 1 ? r / (seg.rows - 1) : 0.5
      const color = new THREE.Color(seg.top).lerp(new THREE.Color(seg.bottom), t)
      blocks.push({ chaos, day, logo, delay: rand() * 0.1, phase: rand() * Math.PI * 2, color, logoColor })
    }
  })
  return blocks
}

export function mountBlockScene(host: HTMLElement): BlockScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.set(0, 0, 24)

  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2a35, 1.6))
  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(6, 9, 12)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xffffff, 0.8)
  rim.position.set(-8, -4, 6)
  scene.add(rim)

  const blocks = buildBlocks()
  const geometry = new RoundedBoxGeometry(1, 1, 1, 4, 0.14)
  const material = new THREE.MeshPhysicalMaterial({ roughness: 0.38, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.35 })
  const mesh = new THREE.InstancedMesh(geometry, material, blocks.length)
  blocks.forEach((b, i) => mesh.setColorAt(i, b.color))

  const group = new THREE.Group()
  group.add(mesh)
  scene.add(group)

  let progress = 0
  let pointerX = 0
  let pointerY = 0
  let tiltX = 0
  let tiltY = 0
  let visible = true
  let narrow = false

  const tmpPos = new THREE.Vector3()
  const tmpRot = new THREE.Quaternion()
  const tmpScale = new THREE.Vector3()
  const matrix = new THREE.Matrix4()
  const tmpColor = new THREE.Color()
  const clock = new THREE.Clock()

  function resize() {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    narrow = camera.aspect < 0.95
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(host)

  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true
  })
  io.observe(host)

  function frame() {
    if (!visible || document.hidden) return
    const t = clock.getElapsedTime()

    blocks.forEach((b, i) => {
      const a = smooth(0.06 + b.delay, 0.4 + b.delay, progress)
      const l = smooth(0.52 + b.delay, 0.86 + b.delay, progress)
      tmpPos.lerpVectors(b.chaos.pos, b.day.pos, a).lerp(b.logo.pos, l)
      tmpRot.slerpQuaternions(b.chaos.rot, b.day.rot, a).slerp(b.logo.rot, l)
      tmpScale.lerpVectors(b.chaos.scale, b.day.scale, a).lerp(b.logo.scale, l)
      // Dağınıkken bloklar havada süzülür; düzene girdikçe durur.
      const drift = 1 - a
      tmpPos.y += Math.sin(t * 0.7 + b.phase) * 0.35 * drift
      tmpPos.x += Math.cos(t * 0.5 + b.phase) * 0.2 * drift
      matrix.compose(tmpPos, tmpRot, tmpScale)
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, tmpColor.lerpColors(b.color, b.logoColor, l))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true

    // Gün şeridi hafif eğik (izometrik), logo yine karşıdan okunur.
    const dayTilt = smooth(0.1, 0.4, progress) * (1 - smooth(0.55, 0.85, progress))
    tiltX += (pointerY * 0.18 - tiltX) * 0.06
    tiltY += (pointerX * 0.3 - tiltY) * 0.06
    group.rotation.x = -0.42 * dayTilt + tiltX
    group.rotation.y = 0.5 * dayTilt + tiltY + Math.sin(t * 0.25) * 0.05 * (1 - dayTilt)

    // Geniş ekranda metin solda, sahne sağda; dar ekranda metin üstte, sahne altta.
    if (narrow) {
      group.position.set(0, -3.2, 0)
      group.scale.setScalar(0.5)
    } else {
      group.position.set(4.6, -0.2, 0)
      group.scale.setScalar(1)
    }
    renderer.render(scene, camera)
  }
  renderer.setAnimationLoop(frame)

  return {
    setProgress: (p) => {
      progress = p
    },
    setPointer: (x, y) => {
      pointerX = x
      pointerY = y
    },
    dispose: () => {
      renderer.setAnimationLoop(null)
      ro.disconnect()
      io.disconnect()
      geometry.dispose()
      material.dispose()
      mesh.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
