// Manzara şekilleri: deterministik (Math.random yok), her açılışta aynı gökyüzü ve dağlar.

/** İndeksten 0..1 arası sabit sayı. */
export function unit(i: number, seed = 1): number {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Sivri dağ silueti: genişlik boyunca tepe ve vadiler, altı kapalı. */
export function mountainPath(width: number, height: number, seed: number): string {
  const spacing = height * 0.85
  const count = Math.ceil(width / spacing) + 1
  let d = `M0 ${height} L0 ${height * 0.5}`
  for (let i = 0; i < count; i++) {
    const peakX = i * spacing + spacing * 0.5
    d += ` L${peakX} ${height * (0.08 + unit(i, seed) * 0.4)}`
    d += ` L${peakX + spacing * 0.5} ${height * (0.55 + unit(i + 40, seed) * 0.3)}`
  }
  return `${d} L${count * spacing} ${height} Z`
}

/** Yumuşak tepe silueti: tepe noktaları arasında kübik eğriler, altı kapalı. */
export function hillPath(width: number, height: number, seed: number, low: number, high: number): string {
  const spacing = height * 2.2
  const count = Math.ceil(width / spacing) + 1
  const y = (i: number) => height * (low + unit(i, seed) * (high - low))
  let d = `M0 ${height} L0 ${y(0)}`
  for (let i = 0; i < count; i++) {
    const x0 = i * spacing
    const x1 = x0 + spacing
    d += ` C${x0 + spacing / 2} ${y(i)} ${x1 - spacing / 2} ${y(i + 1)} ${x1} ${y(i + 1)}`
  }
  return `${d} L${count * spacing} ${height} Z`
}
