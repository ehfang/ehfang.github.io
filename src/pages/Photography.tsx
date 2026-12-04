import {
  easeOut,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence } from 'motion/react'
import { Lightbox } from '../components/gallery/Lightbox'
import { Starfield } from '../components/fx/Starfield'
import { LiquidIridescence } from '../components/fx/LiquidIridescence'
import { FeaturedShuffle, type Browse } from '../components/gallery/FeaturedShuffle'
import { AsciiGlobe, type GlobeView } from '../components/globe/AsciiGlobe'
import { IconLink } from '../components/ui/IconLink'
import { Reveal } from '../components/ui/Reveal'
import { ScrollArc } from '../components/ui/ScrollArc'
import { ScrollBadge } from '../components/ui/ScrollBadge'
import { photoPlaces, placeOf } from '../data/photoPlaces'
import { photos, type Photo } from '../data/photos'
import { subsolarPoint } from '../lib/sun'
import { cn } from '../lib/cn'
import { site } from '../data/site'

// where the sun was overhead when a photo was taken
const sunAt = (photo: Photo) =>
  photo.takenAt ? subsolarPoint(new Date(photo.takenAt)) : undefined

// the photos taken at a place, in gallery order
/** A photo's local time of day, in minutes after midnight, read straight
    from its timestamp (written in the place's own time); photos without
    one sort last. */
const timeOfDay = (photo: Photo) => {
  const t = photo.takenAt?.match(/T(\d\d):(\d\d)/)
  return t ? Number(t[1]) * 60 + Number(t[2]) : 24 * 60
}

// a place's photos run from morning to night, whatever day each was taken,
// so stepping through them moves the sun one way round the globe
const photosAt = (id: string) =>
  photos
    .map((_, i) => i)
    .filter((i) => placeOf(photos[i])?.id === id)
    .sort((a, b) => timeOfDay(photos[a]) - timeOfDay(photos[b]))

// only stars that have at least one photo
const starPlaces = photoPlaces.filter((place) =>
  photos.some((photo) => placeOf(photo)?.id === place.id),
)

/*
 * The photo Shuffle deals after `current`: any one not yet seen, at random;
 * once everything has been seen, a new round starts. It can stay at the same
 * place, but not for more than two photos running: after two from one place
 * (`run`), the next comes from somewhere else.
 */
function pickNext(current: number, seen: Set<number>, run: number): number {
  if (photos.length < 2) return current
  let unseen = photos.map((_, i) => i).filter((i) => i !== current && !seen.has(i))
  if (!unseen.length) {
    // all seen: start over, counting only the one on top
    seen.clear()
    seen.add(current)
    unseen = photos.map((_, i) => i).filter((i) => i !== current)
  }
  if (run >= MAX_RUN) {
    const here = placeOf(photos[current])?.id
    const elsewhere = unseen.filter((i) => placeOf(photos[i])?.id !== here)
    // (only this place left unseen: nothing else for it)
    if (elsewhere.length) return pick(elsewhere)
  }
  return pick(unseen)
}

// the most photos in a row Shuffle shows from one place
const MAX_RUN = 2

const pick = (list: number[]) => list[Math.floor(Math.random() * list.length)]

const desktopQuery = '(min-width: 1024px)'
function useDesktop() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(desktopQuery)
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    },
    () => window.matchMedia(desktopQuery).matches,
    () => true,
  )
}

/*
 * The Photography page opens on its title, with the globe just peeking up
 * from the bottom edge. Scrolling (on desktop the screen holds still while
 * you do) brings the globe up to full size with the stack of prints beside
 * it. The star for the print on top glows and pulses; Shuffle deals a random
 * print and turns the globe to it, and clicking a star deals a print from
 * that place.
 */
export function Photography() {
  const desktop = useDesktop()
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * photos.length),
  )
  // bumping the nonce turns the globe even when the place hasn't changed
  const [focus, setFocus] = useState(() => ({
    id: placeOf(photos[index])?.id ?? '',
    nonce: 0,
  }))

  // Shuffle goes through every photo once, in a random order, before any
  // comes round again, and changes place at least every third photo.
  // Every photo that lands on top counts as seen, however it got there.
  const seen = useRef(new Set([index]))
  // how many photos in a row have been from the current place
  const run = useRef(1)
  const [upNext, setUpNext] = useState(() => pickNext(index, seen.current, 1))

  const show = (i: number) => {
    seen.current.add(i)
    run.current = placeOf(photos[i])?.id === placeOf(photos[index])?.id ? run.current + 1 : 1
    setIndex(i)
    setUpNext(pickNext(i, seen.current, run.current))
    setFocus((f) => ({ id: placeOf(photos[i])?.id ?? f.id, nonce: f.nonce + 1 }))
  }

  // The caption always offers ‹ 2 / 6 › to step through the photos from
  // the place of the one on top; clicking its star steps forward too.
  const showPlace = (id: string) => {
    const here = photosAt(id)
    if (!here.length) return
    const at = here.indexOf(index)
    show(here[(at + 1) % here.length])
  }
  const herePlace = placeOf(photos[index])
  const hereList = herePlace ? photosAt(herePlace.id) : [index]
  const browse: Browse = {
    at: hereList.indexOf(index) + 1,
    total: hereList.length,
    place: herePlace?.label ?? '',
    step: (by) => {
      const at = hereList.indexOf(index)
      show(hereList[(at + by + hereList.length) % hereList.length])
    },
  }

  // where the globe faces, each frame, so the sky behind it turns with it
  const globeView = useRef<GlobeView | null>(null)
  const takenAt = photos[index].takenAt
  const sky = (
    <Starfield
      view={globeView}
      when={takenAt ? new Date(takenAt) : undefined}
      // the phone's narrower screen packs the same sky in tighter, so it's dimmer
      brightness={desktop ? 1 : 0.6}
      // and the wide screen shows fewer stars at a time, so more of them
      // twinkle there
      twinkles={desktop ? 2 : 1}
    />
  )
  const globe = (
    <AsciiGlobe
      viewOut={globeView}
      places={starPlaces}
      activeId={placeOf(photos[index])?.id}
      focus={focus}
      onSelect={showPlace}
      maxScale={desktop ? START_SCALE : 1}
      // finer characters on a big screen, for more detail
      density={desktop ? 210 : 110}
      // lit as the Earth was when the photo was taken
      sun={sunAt(photos[index])}
    />
  )
  // the full-size viewer. Arrowing through it and closing leaves the stack
  // (and the globe) on the photo you ended on.
  // Every photo looked at in it counts as seen, so Shuffle won't deal it
  // again this round.
  const [viewing, setViewing] = useState<number | null>(null)
  const view = (i: number) => {
    seen.current.add(i)
    setViewing(i)
  }
  const closeViewer = () => {
    if (viewing !== null && viewing !== index) {
      show(viewing)
    } else {
      // Shuffle's next pick may have just been looked at
      setUpNext(pickNext(index, seen.current, run.current))
    }
    setViewing(null)
  }

  const stack = (
    <FeaturedShuffle
      photos={photos}
      index={index}
      upNext={upNext}
      onChange={show}
      onOpen={view}
      browse={browse}
    />
  )

  return (
    <main>
      {desktop ? (
        <DesktopStage globe={globe} stack={stack} sky={sky} />
      ) : (
        <PhoneStage globe={globe} stack={stack} sky={sky} />
      )}

      <AnimatePresence>
        {viewing !== null && (
          <Lightbox
            photos={photos}
            index={viewing}
            onClose={closeViewer}
            onNavigate={view}
          />
        )}
      </AnimatePresence>
    </main>
  )
}

function TitleBlock() {
  return (
    <>
      <Reveal immediate>
        <p className="font-mono text-xs tracking-[0.24em] text-mist uppercase">
          Fujifilm X100VI · 35mm
        </p>
      </Reveal>
      <Reveal delay={0.1} immediate>
        <h1 className="mt-7 text-[clamp(2.6rem,6.5vw,5rem)] leading-[1.02] font-extralight tracking-[-0.02em]">
          Photography
        </h1>
      </Reveal>
      <Reveal delay={0.2} immediate>
        <p className="mt-8 max-w-md font-serif text-2xl leading-snug tracking-[0.01em] text-paper">
          from the street and the road
        </p>
      </Reveal>
      <Reveal delay={0.3} immediate>
        {/* -ml lines the icon itself up with the text above, past its
            tap padding */}
        <div className="mt-6 -ml-3">
          <IconLink icon="instagram" href={site.instagram} label="Instagram" />
        </div>
      </Reveal>
    </>
  )
}

interface StageProps {
  globe: React.ReactNode
  stack: React.ReactNode
  /** the night sky behind the globe */
  sky: React.ReactNode
}

/*
 * Desktop: a tall section whose inner frame sticks to the screen. Over the
 * first half of the scroll the title fades away and the globe rises from
 * just below the fold, growing to full size; the print stack slides in
 * beside it. The last stretch holds the finished view.
 */
function DesktopStage({ globe, stack, sky }: StageProps) {
  const track = useRef<HTMLElement>(null)
  const globeBox = useRef<HTMLDivElement>(null)
  // progress through the section, 0 to 1, held at 1 once past it. Worked
  // out from the page scroll by hand rather than with useScroll's target:
  // that hands the animations to the browser's scroll timeline, which drops
  // them (snapping everything back to its starting look) past the end.
  const { scrollY } = useScroll()
  const span = useRef({ top: 0, length: 1 })
  const scrolled = useTransform(scrollY, (y) =>
    Math.min(1, Math.max(0, (y - span.current.top) / span.current.length)),
  )
  // A mouse wheel scrolls in notches, ~100px at a time, all in one frame, so
  // followed exactly the globe would jump with each notch and then sit still.
  // A spring eases it between them instead: it trails the scroll by a moment
  // and glides, whatever the wheel does. (Trackpads and touch scroll smoothly
  // already, and barely notice it.)
  const eased = useSpring(scrolled, { stiffness: 260, damping: 38, restDelta: 0.00005 })
  const p = useReducedMotion() ? scrolled : eased

  // how far below its final spot the globe starts, so only its top shows
  // above the fold. Measured, since it depends on the window's height.
  const [drop, setDrop] = useState(400)
  // how far the globe rises at the end, to show its bottom edge
  const [rise, setRise] = useState(0)
  // where the scroll prompt goes: concentric with the globe as it first
  // peeks up, just above its edge
  const [arc, setArc] = useState<null | { cx: number; cy: number; r: number }>(null)
  useEffect(() => {
    const measure = () => {
      const el = globeBox.current
      const section = track.current
      if (!el || !section) return
      const top = section.getBoundingClientRect().top + window.scrollY
      span.current = {
        top,
        length: Math.max(1, section.offsetHeight - window.innerHeight),
      }
      const h = window.innerHeight
      const size = el.offsetWidth
      // in the end the globe's top sits a little under the 72px nav
      const finalTop = 72 + GLOBE_TOP
      // starting scaled up, its top should sit at 74% of the screen
      setDrop(0.74 * h - finalTop - (size * (1 - START_SCALE)) / 2)
      // the disc's bottom (it's inset 4% in its box), plus a little room
      setRise(Math.max(0, finalTop + 0.96 * size + 40 - h))
      // the globe's box starts with its top at 74% of the screen; the disc
      // inside it is 92% of the box
      const shownSize = size * START_SCALE
      setArc({
        cx: el.offsetLeft + size / 2,
        cy: 0.74 * h + shownSize / 2,
        r: 0.46 * shownSize + 44,
      })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // timings in screen heights of scrolling, out of STAGE_SCROLL
  const at = (screens: number) => screens / STAGE_SCROLL
  const titleOpacity = useTransform(p, [0, at(0.3)], [1, 0])
  const titleY = useTransform(p, [0, at(0.3)], [0, -60])
  const badgeOpacity = useTransform(p, [0, at(0.11)], [1, 0])
  // The globe settles into place over the same stretch the prints take to
  // come into focus (their blur clears at GLOBE_IN), so the two arrive
  // together, and it starts large enough that the shrink is slow and calm.
  const globeScale = useTransform(p, [0, at(GLOBE_IN)], [START_SCALE, 1])
  // the globe rises into place, holds there a while, then keeps rising
  // until its bottom edge shows, while the prints stay put
  const globeY = useTransform(
    p,
    [0, at(GLOBE_IN), at(GLOBE_IN + 0.35), at(GLOBE_IN + 0.85)],
    [drop, 0, 0, -rise],
  )
  // The prints come in slowly over most of the globe's rise, settling just
  // before it holds: they rise from below as the globe does, fading in and
  // coming into focus (a blur that sharpens) as the page scrolls, so they
  // develop into view rather than appear. Eased at both ends.
  // (never quite 0: at 0 the browser skips drawing the prints, and drawing
  // them for the first time mid-scroll held up a frame by 100ms or more.
  // At 0.003 they're drawn up front, and still can't be seen.)
  const stackOpacity = useTransform(
    p,
    [at(PRINTS + 0.18), at(PRINTS + 0.5), at(PRINTS + 0.95)],
    [0.003, 0.45, 1],
  )
  const stackY = useTransform(p, [at(PRINTS + 0.12), at(PRINTS + 1)], [200, 0], { ease: easeOut })
  const stackBlur = useTransform(p, [at(PRINTS + 0.18), at(GLOBE_IN)], [16, 0], { ease: easeOut })
  const stackFilter = useTransform(stackBlur, (b) => (b < 0.2 ? 'none' : `blur(${b.toFixed(1)}px)`))

  // the title can only be clicked while it's mostly there
  const [titleLive, setTitleLive] = useState(true)
  useMotionValueEvent(titleOpacity, 'change', (v) => setTitleLive(v > 0.5))

  // the stack can't be clicked until it has mostly faded in
  const [stackLive, setStackLive] = useState(false)
  useMotionValueEvent(stackOpacity, 'change', (v) => setStackLive(v > 0.6))

  return (
    <section ref={track} className="relative h-[340svh]">
      {/* the background: the night sky as it was when the photo was
          taken, held to the screen... */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="sticky top-0 h-svh overflow-hidden">
          {sky}
        </div>
      </div>
      {/* ...under the water, which belongs to the first screen and scrolls
          up and away with the page as on the home page, draining off at its
          bottom edge, so the stars come out from under it */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-svh">
        <LiquidIridescence
          palette="astral"
          dim={0.85}
          fadeBottom="clamp(420px,52vw,980px)"
          className="bottom-[calc(clamp(280px,34vw,640px)*-1)]"
        />
      </div>

      <div className="sticky top-0 h-svh overflow-hidden">

        {/* title, bottom left, as on the home hero. It sits above the globe,
            whose square box, scaled up at the start, reaches over it and
            would catch the Instagram link's clicks; once the title has
            faded, it lets the mouse through to the globe. */}
        <motion.div
          style={{ opacity: titleOpacity, y: titleY }}
          className="pointer-events-none absolute inset-0 z-30"
        >
          <div className="mx-auto flex h-full max-w-[1440px] flex-col justify-end px-10 pb-20">
            <div className={cn('w-fit', titleLive && 'pointer-events-auto')}>
              <TitleBlock />
            </div>
          </div>
        </motion.div>

        {/* the scroll prompt, curving just above the globe's edge */}
        {arc && (
          <motion.div
            style={{ opacity: badgeOpacity }}
            className="pointer-events-none absolute inset-0 z-30"
          >
            <Reveal delay={0.5} immediate className="absolute inset-0">
              <ScrollArc cx={arc.cx} cy={arc.cy} radius={arc.r} />
            </Reveal>
          </motion.div>
        )}

        {/* the prints and the globe, side by side. The globe is bigger than
            the screen: its top shows in full, and the bottom edge of the
            screen cuts it off, like a horizon. */}
        {/* (it spans the screen above the title, so it lets the mouse
            through, and only the globe and the visible prints take it) */}
        <div className="pointer-events-none absolute inset-x-0 top-[72px] bottom-0 z-20 flex items-center justify-center gap-[clamp(1.5rem,3vw,3.5rem)] px-10">
          <motion.div
            style={{ opacity: stackOpacity, y: stackY, filter: stackFilter }}
            className={
              'w-[clamp(270px,24vw,380px)] shrink-0 ' +
              (stackLive ? 'pointer-events-auto' : 'pointer-events-none')
            }
            aria-hidden={!stackLive}
            // inert too: the print turns pointer events back on for itself,
            // and before it has faded in it sits, unseen, over the title's
            // Instagram link, catching its hover and clicks
            inert={!stackLive}
          >
            {stack}
          </motion.div>
          <motion.div
            ref={globeBox}
            style={{ scale: globeScale, y: globeY, marginTop: GLOBE_TOP }}
            // as big as the width allows, up to about three quarters showing
            className="pointer-events-auto w-[min(calc(133svh-160px),66vw)] shrink-0 self-start"
          >
            {globe}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// the globe starts this much larger than its final size, rising like a
// horizon from the bottom of the screen, and shrinks into place
const START_SCALE = 2
// when, in screen heights of scrolling, the globe reaches its place and the
// prints come fully into focus: together
const GLOBE_IN = 1.25
// how much later the prints start coming in than the globe starts shrinking:
// enough that they take their usual time to come into focus, and still
// finish at GLOBE_IN with the globe
const PRINTS = GLOBE_IN - 0.9
// how many screen heights of scrolling the stage takes: its section is this
// plus one screen tall
const STAGE_SCROLL = 2.4
// the gap between the nav and the top of the globe, in its final place
const GLOBE_TOP = 40

/*
 * Phones: the title fills the first screen with the badge, then the print
 * stack, then the globe, each settling in as it scrolls into view.
 */
function PhoneStage({ globe, stack, sky }: StageProps) {
  return (
    <section className="relative overflow-hidden">
      {/* the water belongs to the first screen, draining off at its foot */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-svh">
        <LiquidIridescence palette="astral" dim={0.85} fadeBottom="clamp(200px,40vw,420px)" />
      </div>
      {/* below the title the water gives way to the night sky */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[80svh] bottom-0">
        {sky}
      </div>
      <div className="relative z-10 flex min-h-svh flex-col justify-end px-6 pt-28 pb-28 md:px-10">
        <TitleBlock />
        <Reveal delay={0.4} immediate className="absolute right-6 bottom-6 hidden [@media(min-height:560px)]:block">
          <ScrollBadge />
        </Reveal>
      </div>
      <div className="relative z-10 px-6 pb-24 md:px-10">
        <Reveal className="mx-auto w-[min(78vw,340px)]">{stack}</Reveal>
        <Reveal className="mx-auto mt-16 max-w-[520px]">{globe}</Reveal>
      </div>
    </section>
  )
}
