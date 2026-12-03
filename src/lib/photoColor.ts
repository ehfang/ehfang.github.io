/*
 * A photo's main colour, for the glow behind it: the image is shrunk to a
 * few pixels and averaged, each pixel counting more the more colourful and
 * bright it is, so a night street's neon wins over its black sky. The result
 * is brightened to a set level, so dark photos glow as much as light ones.
 * Worked out once per photo, the first time it's asked for.
 */

const cache = new Map<string, Promise<[number, number, number]>>()
const NEUTRAL: [number, number, number] = [200, 190, 170]

export function photoColor(src: string) {
  let found = cache.get(src)
  if (!found) {
    found = new Promise((resolve) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => {
        try {
          const n = 24
          const canvas = document.createElement('canvas')
          canvas.width = n
          canvas.height = n
          const ctx = canvas.getContext('2d', { willReadFrequently: true })
          if (!ctx) return resolve(NEUTRAL)
          ctx.drawImage(img, 0, 0, n, n)
          const px = ctx.getImageData(0, 0, n, n).data
          let r = 0
          let g = 0
          let b = 0
          let total = 0
          for (let i = 0; i < px.length; i += 4) {
            const max = Math.max(px[i], px[i + 1], px[i + 2])
            const min = Math.min(px[i], px[i + 1], px[i + 2])
            const sat = max ? (max - min) / max : 0
            const w = 0.05 + sat * sat * (max / 255)
            r += px[i] * w
            g += px[i + 1] * w
            b += px[i + 2] * w
            total += w
          }
          const c = [r / total, g / total, b / total]
          const top = Math.max(...c) || 1
          resolve(c.map((v) => Math.round((v / top) * 225)) as [number, number, number])
        } catch {
          resolve(NEUTRAL)
        }
      }
      img.onerror = () => resolve(NEUTRAL)
      img.src = src
    })
    cache.set(src, found)
  }
  return found
}
