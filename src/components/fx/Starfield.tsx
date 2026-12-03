import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import type { GlobeView } from '../globe/AsciiGlobe'
import { subsolarPoint } from '../../lib/sun'

interface StarfieldProps {
  /** the globe's view, which AsciiGlobe keeps up to date */
  view: React.RefObject<GlobeView | null>
  /** the moment to show the sky for */
  when?: Date
  /** how bright the stars are, 0–1 (lower where they crowd closer together,
      as on phones) */
  brightness?: number
  /** how many stars twinkle, as a multiple of the usual share (about one
      in four bright stars): more where fewer stars are on screen at once */
  twinkles?: number
  className?: string
}

const DEG = Math.PI / 180

/** Greenwich sidereal time, in degrees: how far the Earth has turned under
    the stars, which is what lines the sky up with the ground below it. */
function siderealDeg(date: Date) {
  const days = date.getTime() / 86_400_000 + 2440587.5 - 2451545.0
  return (((280.46061837 + 360.98564736629 * days) % 360) + 360) % 360
}

/** A star's colour from its B-V index: blue-white for hot stars, through
    white and cream, to orange for cool ones. */
function starColor(bv: number): [number, number, number] {
  const stops: [number, [number, number, number]][] = [
    [-0.3, [162, 186, 255]],
    [0.0, [206, 220, 255]],
    [0.4, [248, 247, 255]],
    [0.8, [255, 238, 214]],
    [1.2, [255, 214, 165]],
    [1.8, [255, 186, 130]],
  ]
  if (bv <= stops[0][0]) return stops[0][1]
  for (let i = 1; i < stops.length; i++) {
    const [b1, c1] = stops[i]
    const [b0, c0] = stops[i - 1]
    if (bv <= b1) {
      const t = (bv - b0) / (b1 - b0)
      return [0, 1, 2].map((k) => c0[k] + (c1[k] - c0[k]) * t) as [number, number, number]
    }
  }
  return stops[stops.length - 1][1]
}

/*
 * The real night sky behind the globe, as it was at `when`.
 *
 * The stars are fixed in space while the Earth turns under them, so at a
 * given moment each star sits over one point on the globe (its declination
 * as latitude; its right ascension less the sidereal time as longitude). The
 * sky is drawn in the globe's own frame, turned with it every frame, so it
 * stays put relative to the Earth as the globe spins or is dragged, and a
 * new `when` swings it round to the new moment. Seen from out here, the
 * stars visible are the ones beyond the globe, so they're projected from
 * just in front of it, centred on it; the globe's disc hides those behind it.
 *
 * The sun is drawn too, as a soft glow, when it's on the far side.
 */
export function Starfield({
  view,
  when,
  brightness = 1,
  twinkles = 1,
  className,
}: StarfieldProps) {
  const brightnessRef = useRef(brightness)
  brightnessRef.current = brightness
  const twinklesRef = useRef(twinkles)
  twinklesRef.current = twinkles
  const reduced = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // the sky's turn and the sun, eased towards their new values
  const target = useRef({ turn: 0, sun: [0, 0, 1] as number[] })
  if (when) {
    const s = subsolarPoint(when)
    target.current = {
      turn: siderealDeg(when) * DEG,
      sun: [
        Math.cos(s.lat * DEG) * Math.sin(s.lng * DEG),
        Math.sin(s.lat * DEG),
        Math.cos(s.lat * DEG) * Math.cos(s.lng * DEG),
      ],
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let stars: Float32Array | null = null
    let colors: string[] = []
    // the same colours as bare "r,g,b", for the halos' gradients
    let tints: string[] = []
    // how each star would twinkle, each at its own pace: per star, how fast
    // in radians a second, where in its cycle it starts, and its draw in the
    // lottery for which ones do (under 1 for about one in four of those
    // bright enough to see it, a few fainter ones; `twinkles` scales that)
    let twinkle: Float32Array | null = null
    let frame = 0
    let last = performance.now()
    let lastDraw = 0
    let onScreen = true
    const now = { turn: target.current.turn, sun: [...target.current.sun] }

    // the catalogue is its own chunk, fetched once the sky is needed
    import('../../data/stars').then(({ STARS }) => {
      const n = STARS.length / 4
      // per star: cos and sin of declination, right ascension in radians,
      // size and alpha from magnitude
      stars = new Float32Array(n * 5)
      colors = new Array(n)
      tints = new Array(n)
      twinkle = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) {
        const [ra, dec, mag, bv] = STARS.slice(i * 4, i * 4 + 4)
        stars[i * 5] = Math.cos(dec * DEG)
        stars[i * 5 + 1] = Math.sin(dec * DEG)
        stars[i * 5 + 2] = ra * DEG
        stars[i * 5 + 3] = Math.max(1.15, 3.1 - 0.36 * mag)
        stars[i * 5 + 4] = Math.min(1, Math.max(0.55, (7.6 - mag) / 4))
        const [r, g, b] = starColor(bv)
        colors[i] = `rgb(${r | 0},${g | 0},${b | 0})`
        tints[i] = `${r | 0},${g | 0},${b | 0}`
        twinkle[i * 3] = 1.2 + Math.random() * 2
        twinkle[i * 3 + 1] = Math.random() * Math.PI * 2
        twinkle[i * 3 + 2] = Math.random() / (mag < 4.6 ? 0.25 : 0.05)
      }
    })

    const draw = (t: number) => {
      frame = onScreen && !document.hidden ? requestAnimationFrame(draw) : 0
      // 30 frames a second is plenty for a sky
      if (t - lastDraw < 30) return
      lastDraw = t
      const dt = Math.min(64, t - last)
      last = t

      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const box = canvas.getBoundingClientRect()
      const w = Math.round(box.width * dpr)
      const h = Math.round(box.height * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, box.width, box.height)
      const v = view.current
      if (!stars || !v?.el) return

      // ease the sky and sun round to the new moment, the short way
      const goal = target.current
      const k = reduced ? 1 : 1 - Math.pow(0.996, dt)
      now.turn += Math.atan2(Math.sin(goal.turn - now.turn), Math.cos(goal.turn - now.turn)) * k
      now.sun = now.sun.map((c, i) => c + (goal.sun[i] - c) * k)
      const sl = Math.hypot(now.sun[0], now.sun[1], now.sun[2]) || 1

      // the globe's centre and radius, within this canvas
      const g = v.el.getBoundingClientRect()
      const cx = g.left + g.width / 2 - box.left
      const cy = g.top + g.height / 2 - box.top
      const radius = g.width * 0.46
      // how wide a view of the sky: about 130° across the screen's larger
      // side (the screen's, not the canvas's, which on phones runs long)
      const focal = 0.34 * Math.max(window.innerWidth, window.innerHeight)

      const cyw = Math.cos(v.yaw)
      const syw = Math.sin(v.yaw)
      const cp = Math.cos(v.pitch)
      const sp = Math.sin(v.pitch)
      // a direction in the globe's frame to a point on the screen, or null
      // if it's not in view (behind us, or hidden by the globe)
      const place = (X: number, Y: number, Z: number) => {
        const x = X * cyw - Z * syw
        const z1 = X * syw + Z * cyw
        const y = Y * cp - z1 * sp
        const z = Y * sp + z1 * cp
        if (z > -0.05) return null
        const px = cx + (x / -z) * focal
        const py = cy - (y / -z) * focal
        return [px, py] as const
      }

      const n = stars.length / 5
      for (let i = 0; i < n; i++) {
        const o = i * 5
        const lng = stars[o + 2] - now.turn
        const p = place(stars[o] * Math.sin(lng), stars[o + 1], stars[o] * Math.cos(lng))
        if (!p) continue
        const [px, py] = p
        if (px < -4 || py < -4 || px > box.width + 4 || py > box.height + 4) continue
        if (Math.hypot(px - cx, py - cy) < radius) continue
        const size = stars[o + 3]
        // a twinkling star holds bright most of the time, then dips almost
        // to nothing and comes back, each on its own beat
        let shine = stars[o + 4] * brightnessRef.current
        if (twinkle && !reduced && twinkle[i * 3 + 2] < twinklesRef.current) {
          const wave = 0.5 + 0.5 * Math.sin((t / 1000) * twinkle[i * 3] + twinkle[i * 3 + 1])
          shine *= 1 - 0.85 * wave ** 4
        }
        ctx.globalAlpha = shine
        ctx.fillStyle = colors[i]
        if (size < 1.5) ctx.fillRect(px - size / 2, py - size / 2, size, size)
        else {
          ctx.beginPath()
          ctx.arc(px, py, size / 2, 0, Math.PI * 2)
          ctx.fill()
          // the brightest get a halo that fades smoothly to nothing, with no
          // edge to it
          if (size > 2.1) {
            const reach = size * 3.2
            const halo = ctx.createRadialGradient(px, py, 0, px, py, reach)
            halo.addColorStop(0, `rgba(${tints[i]},0.3)`)
            halo.addColorStop(0.3, `rgba(${tints[i]},0.1)`)
            halo.addColorStop(1, `rgba(${tints[i]},0)`)
            ctx.globalAlpha = shine
            ctx.fillStyle = halo
            ctx.fillRect(px - reach, py - reach, reach * 2, reach * 2)
          }
        }
      }
      ctx.globalAlpha = 1

      // the sun, when it's beyond the globe: a warm glow, mostly hidden by
      // the Earth when it's right behind it, so it shows as light round the rim
      const sun = place(now.sun[0] / sl, now.sun[1] / sl, now.sun[2] / sl)
      if (sun) {
        const [px, py] = sun
        const glow = ctx.createRadialGradient(px, py, 0, px, py, 140)
        glow.addColorStop(0, 'rgba(255, 246, 226, 0.9)')
        glow.addColorStop(0.08, 'rgba(255, 228, 180, 0.45)')
        glow.addColorStop(0.4, 'rgba(246, 200, 140, 0.1)')
        glow.addColorStop(1, 'rgba(246, 200, 140, 0)')
        ctx.fillStyle = glow
        ctx.fillRect(px - 140, py - 140, 280, 280)
      }
    }

    const start = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      if (onScreen) start()
    })
    io.observe(canvas)
    const vis = () => !document.hidden && start()
    document.addEventListener('visibilitychange', vis)
    start()
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      document.removeEventListener('visibilitychange', vis)
    }
  }, [view, reduced])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={'pointer-events-none absolute inset-0 h-full w-full ' + (className ?? '')}
    />
  )
}
