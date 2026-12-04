import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { isLand } from '../../data/landMask'
import type { PhotoPlace } from '../../data/photoPlaces'
import { cn } from '../../lib/cn'

/*
 * A globe drawn in monospace characters, in the site's mono face. Each frame,
 * every character cell on the disc is traced back to a latitude/longitude:
 * land gets a denser character the more directly it faces the light, ocean
 * gets a faint dot. Stars for the photo locations are real buttons laid over
 * the canvas, moved into place each frame.
 *
 * It spins slowly on its own, can be dragged (with a little momentum), and
 * turns to bring a place to the front whenever `focus` changes.
 *
 * Given `sun`, it's lit as the Earth was at that moment: the half facing the
 * sun is bright, the night half dim (with enough fill light to keep its
 * coastlines), and the light sweeps round to a new `sun` over a second or so.
 * Without it, the light comes from the upper left of the view.
 */

const DEG = Math.PI / 180
/** land, darkest to brightest: all drawn at full strength, each step
    brighter only by drawing more ink, in clear steps. At its size, 6px or so
    on a computer screen, straight strokes stay crisp and curves blur, so the
    top is '$', not '@', whose curls go soft and look dimmer than '#'. Left
    out as too close to a neighbour: '+' (draws the same as '='), and '%'
    (between '#' and '$', it looked brighter or dimmer than '#' depending on
    which ring it sat in). */
const LAND_RAMP = '-~=*#$'

/** Every look a cell can have: a character and a colour. Three shades each
    of ocean dot and grid line (shadow to light), then the land ramp. */
const LOOKS: { ch: string; color: string }[] = [
  ...[0, 1, 2].map((i) => ({ ch: '.', color: `rgba(166, 164, 156, ${0.15 + i * 0.07})` })),
  ...[0, 1, 2].map((i) => ({ ch: '-', color: `rgba(242, 240, 234, ${0.32 + i * 0.11})` })),
  ...[0, 1, 2].map((i) => ({ ch: ':', color: `rgba(242, 240, 234, ${0.32 + i * 0.11})` })),
  ...LAND_RAMP.split('').map((ch) => ({ ch, color: 'rgb(242, 240, 234)' })),
]
const SEA = 0
const PARALLEL = 3
const MERIDIAN = 6
const LAND = 9
/** how fast it spins on its own, in radians per second (a turn every ~2 min) */
const SPIN = 0.055
/** quiet time after a drag or a turn before the spin picks up again, in ms */
const SPIN_PAUSE = 4500
/** the closest two stars may sit on screen, in px, before they're nudged apart */
const STAR_GAP = 26
/** how far up or down it can be tilted */
const MAX_PITCH = 60 * DEG
/** the light without a `sun`: from the upper left of the view, a little in front */
const LIGHT = (() => {
  const v = [-0.55, 0.5, 0.67]
  const n = Math.hypot(...v)
  return v.map((c) => c / n) as [number, number, number]
})()

interface AsciiGlobeProps {
  places: PhotoPlace[]
  /** the place of the photo on show: its star glows and pulses */
  activeId?: string
  /** turn the globe to this place; change `nonce` to turn there again */
  focus?: { id: string; nonce: number }
  onSelect?: (id: string) => void
  /** the largest it will be scaled up by a CSS transform, so the canvas is
      drawn sharp enough for it */
  maxScale?: number
  /** character cells across the disc at normal size: more is finer */
  density?: number
  /** where the sun is overhead (the subsolar point), in degrees */
  sun?: { lat: number; lng: number }
  /** kept up to date with where the globe faces, for things drawn round it */
  viewOut?: React.RefObject<GlobeView | null>
  className?: string
}

/** Where the globe faces (radians), and its element on the page. */
export interface GlobeView {
  yaw: number
  pitch: number
  el: HTMLElement
}

/** A point on the globe as a unit vector, in the same axes the drawing uses. */
const toVec = (lat: number, lng: number): [number, number, number] => [
  Math.cos(lat * DEG) * Math.sin(lng * DEG),
  Math.sin(lat * DEG),
  Math.cos(lat * DEG) * Math.cos(lng * DEG),
]

/** The shortest signed angle from a to b. */
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
/** The tilt that shows a place nicely: towards it, but not all the way to the pole. */
const pitchFor = (lat: number) => Math.max(-MAX_PITCH, Math.min(MAX_PITCH, lat * DEG * 0.85))

export function AsciiGlobe({
  places,
  activeId,
  focus,
  onSelect,
  maxScale = 1,
  density = 72,
  sun,
  viewOut,
  className,
}: AsciiGlobeProps) {
  const viewOutRef = useRef(viewOut)
  viewOutRef.current = viewOut
  const densityRef = useRef(density)
  densityRef.current = density
  const reduced = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const starRefs = useRef(new Map<string, HTMLButtonElement>())

  // where the globe is facing: yaw is the longitude at the centre, pitch
  // the latitude. Kept in a ref: it changes every frame.
  const view = useRef({
    yaw: 0,
    pitch: 22 * DEG,
    // drag momentum, radians per ms
    vYaw: 0,
    vPitch: 0,
    dragging: false,
    // a turn towards a place in progress
    tween: null as null | {
      fromYaw: number
      fromPitch: number
      dYaw: number
      dPitch: number
      start: number
      dur: number
    },
    // when the spin may start again, and how far it has eased back in
    quietUntil: 0,
    spinIn: 1,
  })

  const placesRef = useRef(places)
  placesRef.current = places

  // the sun's direction: where it's heading, and where the light is now on
  // its way there (null until there is a sun, then it starts in place)
  const sunTarget = useRef<[number, number, number] | null>(null)
  sunTarget.current = sun ? toVec(sun.lat, sun.lng) : null
  const sunNow = useRef<[number, number, number] | null>(null)

  // turn to the focused place. The first one is a jump, not a turn, so the
  // page opens already looking at the photo's location.
  const firstFocus = useRef(true)
  // the focus already acted on, so running this effect again (React does in
  // development) doesn't turn the opening jump into a turn
  const handled = useRef<typeof focus>(undefined)
  useEffect(() => {
    if (!focus || focus === handled.current) return
    handled.current = focus
    const place = places.find((p) => p.id === focus.id)
    if (!place) return
    const v = view.current
    const yaw = place.lng * DEG
    const pitch = pitchFor(place.lat)
    v.vYaw = v.vPitch = 0
    if (firstFocus.current) {
      // the page opens already turned to the photo's place, and spinning
      firstFocus.current = false
      v.yaw = yaw
      v.pitch = pitch
      v.tween = null
      return
    }
    if (reduced) {
      v.yaw = yaw
      v.pitch = pitch
      v.tween = null
    } else {
      const dYaw = wrap(yaw - v.yaw)
      v.tween = {
        fromYaw: v.yaw,
        fromPitch: v.pitch,
        dYaw,
        dPitch: pitch - v.pitch,
        start: performance.now(),
        // farther turns take a little longer
        dur: 1100 + 700 * (Math.abs(dYaw) / Math.PI),
      }
    }
    v.quietUntil = performance.now() + SPIN_PAUSE
    v.spinIn = 0
  }, [focus, places, reduced])

  // dragging
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    let last = { x: 0, y: 0, t: 0 }
    let id: number | null = null

    const down = (e: PointerEvent) => {
      // stars are clicked, not dragged
      if ((e.target as HTMLElement).closest('button')) return
      id = e.pointerId
      el.setPointerCapture(id)
      const v = view.current
      v.dragging = true
      v.tween = null
      v.vYaw = v.vPitch = 0
      last = { x: e.clientX, y: e.clientY, t: performance.now() }
      el.dataset.dragging = ''
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      const v = view.current
      const r = el.clientWidth / 2
      const now = performance.now()
      const dx = e.clientX - last.x
      const dy = e.clientY - last.y
      const dt = Math.max(1, now - last.t)
      // drag the surface: moving right brings the west into view
      const dYaw = -dx / r
      const dPitch = dy / r
      v.yaw += dYaw
      v.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, v.pitch + dPitch))
      v.vYaw = dYaw / dt
      v.vPitch = dPitch / dt
      last = { x: e.clientX, y: e.clientY, t: now }
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = null
      const v = view.current
      v.dragging = false
      // no momentum if the pointer stopped before letting go
      if (performance.now() - last.t > 80) v.vYaw = v.vPitch = 0
      v.quietUntil = performance.now() + SPIN_PAUSE
      v.spinIn = 0
      delete el.dataset.dragging
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [])

  // drawing
  useEffect(() => {
    const canvas = canvasRef.current
    const el = wrapRef.current
    if (!canvas || !el) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let size = 0
    // the canvas's pixels per CSS pixel: one per pixel of the screen at the
    // size the globe is shown, but no more than 2, since every extra pixel is
    // drawn every frame
    let res = 1
    // the scale the globe is shown at that `res` is fitted to; it starts at
    // the largest, and follows the globe as it's scaled, once it settles
    let fitScale = maxScale
    let lastShown = 0
    let shownSince = 0
    let frame = 0
    let lastT = performance.now()
    let lastDraw = 0
    let onScreen = true

    const resize = () => {
      size = el.clientWidth
      // (up to 3 for a globe that's never scaled up, as on phones: it's small,
      // so drawing it at the screen's full sharpness costs little. Scaled up
      // past 1.6, it's drawn as if at 1.6 and stretched the rest: it's on
      // the move then, so the slight softness doesn't show, and a canvas
      // sized for the full scale held up frames as the prints came in.)
      res = Math.min(
        maxScale > 1 ? 2 : 3,
        (window.devicePixelRatio || 1) * Math.min(fitScale, 1.6),
      )
      canvas.width = Math.round(size * res)
      canvas.height = Math.round(size * res)
    }

    const draw = (now: number) => {
      const v = view.current
      // left to spin on its own, 30 frames a second is plenty for the
      // characters to shift smoothly, and halves the drawing
      const idle = !v.tween && !v.dragging && Math.abs(v.vYaw) < 1e-5 && Math.abs(v.vPitch) < 1e-5
      if (idle && now - lastDraw < 30) {
        frame = onScreen && !document.hidden ? requestAnimationFrame(draw) : 0
        return
      }
      lastDraw = now
      const dt = Math.min(64, now - lastT)
      lastT = now

      // move the view: a turn in progress, else momentum, else the spin
      if (v.tween) {
        const t = Math.min(1, (now - v.tween.start) / v.tween.dur)
        const k = easeInOut(t)
        v.yaw = v.tween.fromYaw + v.tween.dYaw * k
        v.pitch = v.tween.fromPitch + v.tween.dPitch * k
        if (t === 1) {
          v.tween = null
          v.quietUntil = now + SPIN_PAUSE
        }
      } else if (!v.dragging) {
        if (Math.abs(v.vYaw) > 1e-5 || Math.abs(v.vPitch) > 1e-5) {
          v.yaw += v.vYaw * dt
          v.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, v.pitch + v.vPitch * dt))
          const decay = Math.pow(0.994, dt)
          v.vYaw *= decay
          v.vPitch *= decay
        } else if (!reduced && now > v.quietUntil) {
          v.spinIn = Math.min(1, v.spinIn + dt / 2500)
          // west to east, the way the Earth turns
          v.yaw -= SPIN * v.spinIn * (dt / 1000)
        }
      }

      if (viewOutRef.current && wrapRef.current)
        viewOutRef.current.current = { yaw: v.yaw, pitch: v.pitch, el: wrapRef.current }

      const cy = Math.cos(v.yaw)
      const sy = Math.sin(v.yaw)
      const cp = Math.cos(v.pitch)
      const sp = Math.sin(v.pitch)

      // ease the sunlight towards its new place, along the shortest way round
      const target = sunTarget.current
      if (!target) sunNow.current = null
      else if (!sunNow.current || reduced) sunNow.current = [...target]
      else {
        const k = 1 - Math.pow(0.996, dt)
        const n = sunNow.current.map((c, i) => c + (target[i] - c) * k)
        const len = Math.hypot(n[0], n[1], n[2]) || 1
        sunNow.current = [n[0] / len, n[1] / len, n[2] / len]
      }
      const S = sunNow.current
      const R = size * 0.46
      const c = size / 2

      // Characters keep the same size on screen however much the globe is
      // scaled, so a bigger globe shows more of them, and more detail:
      // `density` cells across the disc at its normal size, each a little
      // wider than its character so the art stays airy.
      const shown = el.getBoundingClientRect().width / size
      // Match the canvas to the size the globe is shown at, once its scaling
      // has held still a moment (re-fitting every frame while it's scaled
      // would be slow). A canvas drawn for a bigger globe and shrunk to fit
      // loses a different slice of each row of characters, so some rows come
      // out crisp and others soft and dim.
      if (maxScale > 1 && shown) {
        if (Math.abs(shown - lastShown) > 0.002) {
          lastShown = shown
          shownSince = now
        } else if (now - shownSince > 150 && Math.abs(shown - fitScale) > 0.002) {
          fitScale = Math.min(maxScale, Math.max(0.3, shown))
          resize()
        }
      }
      // (capped, so the big globe at the top of the page stays quick to draw)
      const across = Math.min(
        260,
        Math.round(densityRef.current * Math.max(0.3, Math.min(maxScale, shown || 1))),
      )
      const cellW = (size * 0.92) / across
      const cellH = cellW * 1.8
      const font = Math.max(2.5, cellW / 0.6 / 1.3)
      // half a cell, as an angle in degrees: how close to a grid line a cell
      // must be to draw part of it
      const nearLng = (0.5 * cellW) / R / DEG
      const nearLat = (0.5 * cellH) / R / DEG

      ctx.setTransform(res, 0, 0, res, 0, 0)
      ctx.clearRect(0, 0, size, size)
      ctx.font = `${font}px 'Geist Mono Variable', ui-monospace, monospace`
      ctx.textBaseline = 'middle'

      // Each cell gets one look (a character and a colour). Rather than draw
      // thousands of characters one by one, each row's characters of one
      // look are joined into a string with spaces in the gaps and drawn in a
      // single call, the letter spacing set so every character lands in its
      // cell. Browsers without canvas letter spacing draw cell by cell.
      const rowStrings =
        typeof (ctx as { letterSpacing?: unknown }).letterSpacing === 'string'
      const cols = Math.ceil((2 * R) / cellW) + 2
      const rows = Math.ceil((2 * R) / cellH) + 2
      const x0 = c - (cols / 2) * cellW
      const y0 = c - (rows / 2) * cellH
      // per look: [row y, text] pairs, or [x, y] points without row strings
      const out: (number | string)[][] = LOOKS.map(() => [])
      const line: (string[] | null)[] = LOOKS.map(() => null)

      for (let row = 0; row < rows; row++) {
        const py = y0 + (row + 0.5) * cellH
        // where the row is drawn: on a whole pixel of the canvas, so every
        // row's thin strokes (the dashes most of all) sit on the pixel grid
        // the same way; left between pixels, some rows came out crisp and
        // bright and others smeared and dim
        const ty = Math.round(py * res) / res
        const y = -(py - c) / R
        line.fill(null)
        for (let col = 0; col < cols; col++) {
          const px = x0 + (col + 0.5) * cellW
          const x = (px - c) / R
          const rr = x * x + y * y
          if (rr > 1) continue
          const z = Math.sqrt(1 - rr)
          // back from the view to the globe: undo the tilt, then the turn
          const y1 = y * cp + z * sp
          const z1 = -y * sp + z * cp
          const X = x * cy + z1 * sy
          const Z = -x * sy + z1 * cy
          const lat = Math.asin(Math.max(-1, Math.min(1, y1))) / DEG
          const lng = Math.atan2(X, Z) / DEG
          // some fill light, so the night side still shows its coastlines;
          // the day side starts a touch before the terminator, for twilight
          const facing = S
            ? X * S[0] + y1 * S[1] + Z * S[2]
            : x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]
          const light = 0.3 + 0.7 * Math.max(0, S ? (facing + 0.08) / 1.08 : facing)
          let look = -1
          if (isLand(lat, lng)) {
            // rings of equal width round the sun, one per step of the ramp,
            // from the densest right under it out to the twilight edge (just
            // past 90°, or at it without a sun); beyond, the night side is
            // all the faintest step
            const away = Math.acos(Math.max(-1, Math.min(1, facing))) / DEG
            const ring = Math.floor(away / ((S ? 94.6 : 90) / LAND_RAMP.length))
            look = LAND + Math.max(0, LAND_RAMP.length - 1 - ring)
          } else {
            const shade = Math.min(2, Math.floor(((light - 0.3) / 0.7) * 3))
            // latitude and longitude lines every 30°, across the ocean: their
            // curves say "sphere" even when only an edge of it shows
            const offLat = Math.abs(lat - Math.round(lat / 30) * 30)
            const offLng =
              Math.abs(lng - Math.round(lng / 30) * 30) * Math.cos(lat * DEG)
            if (offLat < nearLat && Math.abs(lat) < 80) look = PARALLEL + shade
            else if (offLng < nearLng && Math.abs(lat) < 80) look = MERIDIAN + shade
            else if ((row + col) % 2 === 0) look = SEA + shade
          }
          if (look < 0) continue
          if (rowStrings) {
            const l = (line[look] ??= new Array(cols).fill(' '))
            l[col] = LOOKS[look].ch
          } else {
            out[look].push(px, ty)
          }
        }
        if (rowStrings)
          line.forEach((l, look) => {
            if (l) out[look].push(ty, l.join('').trimEnd())
          })
      }

      if (rowStrings) {
        ctx.letterSpacing = '0px'
        const charW = ctx.measureText('M').width
        ctx.letterSpacing = `${cellW - charW}px`
        ctx.textAlign = 'left'
        const sx = x0 + (cellW - charW) / 2
        out.forEach((items, look) => {
          if (!items.length) return
          ctx.fillStyle = LOOKS[look].color
          for (let i = 0; i < items.length; i += 2)
            ctx.fillText(items[i + 1] as string, sx, items[i] as number)
        })
        ctx.letterSpacing = '0px'
      } else {
        ctx.textAlign = 'center'
        out.forEach((pts, look) => {
          if (!pts.length) return
          ctx.fillStyle = LOOKS[look].color
          const ch = LOOKS[look].ch
          for (let i = 0; i < pts.length; i += 2)
            ctx.fillText(ch, pts[i] as number, pts[i + 1] as number)
        })
      }

      // the rim: a thin bright edge (its soft glow is the disc's CSS shadow,
      // which costs nothing per frame, unlike a canvas blur)
      ctx.beginPath()
      ctx.arc(c, c, R + cellW * 0.6, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(242, 240, 234, 0.22)'
      ctx.lineWidth = 1 / maxScale
      ctx.stroke()

      // stars: forward from the globe to the view, then onto the screen
      const pts: { el: HTMLButtonElement; x: number; y: number; vis: number }[] = []
      for (const place of placesRef.current) {
        const star = starRefs.current.get(place.id)
        if (!star) continue
        const la = place.lat * DEG
        const lo = place.lng * DEG
        const X = Math.cos(la) * Math.sin(lo)
        const Y = Math.sin(la)
        const Z = Math.cos(la) * Math.cos(lo)
        const x = X * cy - Z * sy
        const z1 = X * sy + Z * cy
        const y = Y * cp - z1 * sp
        const z = Y * sp + z1 * cp
        // fade out as it rounds the edge, gone behind
        const vis = Math.max(0, Math.min(1, (z - 0.02) / 0.22))
        pts.push({ el: star, x: c + x * R, y: c - y * R, vis })
      }
      // stars closer than this on screen are pushed apart along the line
      // between them, so neighbours like Hong Kong and Macau stay separate
      const gap = STAR_GAP / Math.max(0.3, shown || 1)
      for (let pass = 0; pass < 3; pass++)
        for (let i = 0; i < pts.length; i++)
          for (let j = i + 1; j < pts.length; j++) {
            const a = pts[i]
            const b = pts[j]
            if (!a.vis || !b.vis) continue
            let dx = b.x - a.x
            let dy = b.y - a.y
            let d = Math.hypot(dx, dy)
            if (d >= gap) continue
            if (d < 0.01) {
              dx = 1
              dy = 0
              d = 1
            }
            const push = (gap - d) / 2
            a.x -= (dx / d) * push
            a.y -= (dy / d) * push
            b.x += (dx / d) * push
            b.y += (dy / d) * push
          }
      for (const { el: star, x, y, vis } of pts) {
        // the label goes on the first side with no other star in the way:
        // right, left, below, then above
        const u = 1 / (shown || 1)
        const taken = (inBox: (dx: number, dy: number) => boolean) =>
          pts.some((o) => o.el !== star && o.vis > 0.5 && inBox(o.x - x, o.y - y))
        const sides: [string, (dx: number, dy: number) => boolean][] = [
          // each box is roughly where that label's text would sit
          ['right', (dx, dy) => dx > 0 && dx < 150 * u && Math.abs(dy) < 16 * u],
          ['left', (dx, dy) => dx < 0 && dx > -150 * u && Math.abs(dy) < 16 * u],
          ['bottom', (dx, dy) => dy > 10 * u && dy < 50 * u && Math.abs(dx) < 80 * u],
          ['top', (dx, dy) => dy < -10 * u && dy > -50 * u && Math.abs(dx) < 80 * u],
        ]
        star.dataset.side = (sides.find(([, box]) => !taken(box)) ?? sides[0])[0]
        star.style.transform = `translate(${x}px, ${y}px)`
        star.style.opacity = String(vis)
        star.style.pointerEvents = vis > 0.5 ? 'auto' : 'none'
        star.tabIndex = vis > 0.5 ? 0 : -1
      }

      if (onScreen && !document.hidden) frame = requestAnimationFrame(draw)
      else frame = 0
    }

    const start = () => {
      if (frame) return
      lastT = performance.now()
      frame = requestAnimationFrame(draw)
    }

    resize()
    const ro = new ResizeObserver(() => {
      resize()
      start()
    })
    ro.observe(el)
    // only draw while it can be seen
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) start()
    })
    io.observe(el)
    const vis = () => !document.hidden && start()
    document.addEventListener('visibilitychange', vis)
    // the mono face may still be loading; measure again once it's in
    document.fonts?.ready.then(() => {
      resize()
      start()
    })
    start()

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', vis)
    }
  }, [reduced, maxScale])

  return (
    <div
      ref={wrapRef}
      className={cn(
        'globe relative aspect-square w-full cursor-grab touch-pan-y select-none data-[dragging]:cursor-grabbing',
        className,
      )}
    >
      {/* the planet itself: a solid dark disc, so nothing behind it (stars
          or water) shows through, lit a touch from the upper left, with a
          faint rim of light */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[4%] rounded-full bg-[radial-gradient(circle_at_36%_32%,rgb(22_22_21)_0%,rgb(12_12_11)_62%,rgb(10_10_9)_100%)] shadow-[0_0_14px_rgb(242_240_234/0.12),0_0_60px_rgb(242_240_234/0.06),inset_0_0_0_1px_rgb(242_240_234/0.07),inset_8px_10px_40px_rgb(242_240_234/0.05)]"
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 h-full w-full"
      />
      {places.map((place) => {
        const active = place.id === activeId
        return (
          <button
            key={place.id}
            ref={(el) => {
              if (el) starRefs.current.set(place.id, el)
              else starRefs.current.delete(place.id)
            }}
            type="button"
            onClick={() => onSelect?.(place.id)}
            aria-label={`Show a photo from ${place.label}`}
            aria-pressed={active}
            // a 32px target centred on the point; the label hangs off to the right
            className="group absolute top-0 left-0 -mt-4 -ml-4 grid h-8 w-8 place-items-center rounded-full opacity-0"
          >
              <span
                className={cn(
                  'leading-none transition-[color,font-size] duration-500',
                  active
                    ? 'globe-star-active text-[1.6rem] text-link-hover'
                    : 'text-[1.05rem] text-link [text-shadow:0_0_6px_rgb(246_211_148/0.55)] group-hover:text-link-hover',
                )}
              >
                ✦
              </span>
            <span
              className={cn(
                // a dark shadow keeps the label readable over the land characters
                'pointer-events-none absolute top-1/2 left-8 -translate-y-1/2 group-data-[side=left]:right-8 group-data-[side=left]:left-auto group-data-[side=top]:top-auto group-data-[side=top]:bottom-7 group-data-[side=top]:left-1/2 group-data-[side=top]:-translate-x-1/2 group-data-[side=top]:translate-y-0 group-data-[side=bottom]:top-7 group-data-[side=bottom]:left-1/2 group-data-[side=bottom]:-translate-x-1/2 group-data-[side=bottom]:translate-y-0 font-mono text-[11px] tracking-[0.18em] whitespace-nowrap uppercase transition-opacity duration-500 [text-shadow:0_0_4px_#0a0a09,0_0_10px_#0a0a09,0_0_18px_#0a0a09]',
                active
                  ? 'text-link-hover opacity-100'
                  : 'text-mist opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
              )}
            >
              {place.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
