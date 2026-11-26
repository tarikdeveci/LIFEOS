/**
 * Hazır cümle çipi: dokununca metnin sonuna yeni satırda eklenir. Boş kutu karşısında
 * takılan kullanıcıya bir başlangıç verir; yazdığını silmez, aynı çipi iki kez eklemez.
 */
export function appendChip(text: string, chip: string, max: number): string {
  const lines = text.split('\n').map((line) => line.trim())
  if (lines.some((line) => line.startsWith(chip))) return text
  const base = text.replace(/\s+$/, '')
  const next = base ? `${base}\n${chip} ` : `${chip} `
  return next.length > max ? text : next
}
