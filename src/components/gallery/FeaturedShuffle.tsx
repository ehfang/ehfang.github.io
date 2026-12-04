import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { Photo } from '../../data/photos'
import { photoColor } from '../../lib/photoColor'
import { EASE_EDITORIAL } from '../ui/Reveal'

/** Random tilt in degrees, so no two deals land quite the same way. */
const tilt = () => (Math.random() * 2 - 1) * 3

interface FeaturedShuffleProps {
  photos: Photo[]
  /** the photo on top of the stack */
  index: number
  /** the photo Shuffle deals next (the page decides, so it can keep track of
      what has been seen); its file is fetched ahead of time */
  upNext: number
  /** called with the photo to deal next */
  onChange: (index: number) => void
  /** open the print on top full-size */
  onOpen?: (index: number) => void
  /** where this photo sits among its place's photos, and a way to step
      through them */
  browse?: Browse | null
}

export interface Browse {
  /** 1-based */
  at: number
  total: number
  place: string
  step: (by: -1 | 1) => void
}

/*
 * One print from the gallery, shown on top of a small stack. The page picks
 * which photo is on top (it changes when a star on the globe is clicked,
 * too); Shuffle flicks the top print away and deals a random one down onto
 * the stack.
 */
export function FeaturedShuffle({
  photos,
  index,
  upNext,
  onChange,
  onOpen,
  browse,
}: FeaturedShuffleProps) {
  const reduced = useReducedMotion()
  // each new print lands at its own tilt
  const [deal, setDeal] = useState(() => ({ index, angle: tilt() }))
  if (deal.index !== index) setDeal({ index, angle: tilt() })
  const angle = deal.angle
  const [spins, setSpins] = useState(0)
  // the next photo's file is fetched ahead of time, so a shuffle never
  // shows a half-loaded print
  useEffect(() => {
    const img = new Image()
    img.src = photos[upNext].src
    photoColor(photos[upNext].src)
  }, [upNext, photos])

  // the light the print casts round it, in its own main colour
  const [glow, setGlow] = useState<string | null>(null)
  const src = photos[index].src
  useEffect(() => {
    let live = true
    photoColor(src).then(([r, g, b]) => live && setGlow(`rgb(${r}, ${g}, ${b})`))
    return () => {
      live = false
    }
  }, [src])

  const shuffle = () => {
    onChange(upNext)
    setSpins((s) => s + 1)
  }

  const photo = photos[index]
  const [title, place] = photo.caption.split(' — ')

  return (
    <figure className="pointer-events-auto">
      <div className="relative isolate aspect-[2/3]">
        {/* the glow: a soft pool of the photo's colour spreading out from
            behind the stack, fading to the next photo's on each shuffle */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -inset-x-[75%] -inset-y-[45%] -z-10 [mask-image:radial-gradient(closest-side,black,rgb(0_0_0/0.45)_45%,transparent)]"
          initial={false}
          animate={{ backgroundColor: glow ?? 'rgb(0, 0, 0)', opacity: glow ? 0.2 : 0 }}
          transition={{ duration: reduced ? 0 : 1.2, ease: EASE_EDITORIAL }}
        />
        {/* the stack underneath: the backs of two prints, slightly askew, in
            a dim warm paper so they stand out from the night sky without
            outshining the photo. The lower one sits a shade deeper. */}
        <div
          aria-hidden
          className="absolute inset-0 translate-x-2 translate-y-1.5 rotate-[4deg] bg-[#5e584d] shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -translate-x-1.5 translate-y-1 -rotate-[3deg] bg-[#7d7667] shadow-[0_16px_40px_-18px_rgb(0_0_0/0.8)]"
        />

        <AnimatePresence initial={false}>
          <motion.button
            key={index}
            type="button"
            // with the gallery gone, the print opens full-size
            onClick={() => onOpen?.(index)}
            aria-label={`View larger: ${photo.caption}`}
            className="group absolute inset-0 block cursor-zoom-in overflow-hidden shadow-[0_30px_80px_-20px_rgb(0_0_0/0.75)]"
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, y: -46, scale: 1.06, rotate: angle - 9 }
            }
            animate={{ opacity: 1, y: 0, x: 0, scale: 1, rotate: angle }}
            // the old print is flicked off to the right, spinning a little
            exit={
              reduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: 220,
                    y: 40,
                    rotate: angle + 24,
                    transition: { duration: 0.55, ease: [0.4, 0, 1, 1] },
                  }
            }
            transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              className="h-full w-full object-cover transition-[filter] duration-500 group-hover:brightness-110"
            />
          </motion.button>
        </AnimatePresence>

        {/* sits on the stack, not the print, so it stays put while the
            print flies off; the dark fill keeps it readable on bright photos.
            (Solid, not frosted: a backdrop blur here sits inside the stack
            that fades, slides and sharpens in as the Photography page
            scrolls, and redrawing it held up frames for 100ms or more.) */}
        <button
          type="button"
          onClick={shuffle}
          aria-label="Shuffle to another photo"
          title="Shuffle"
          className="absolute right-4 bottom-4 z-10 grid h-10 w-10 place-items-center rounded-full border-[1.5px] border-paper/60 bg-ink/65 text-paper transition-colors duration-500 ease-editorial hover:border-paper hover:bg-ink/80"
        >
          {/* on every shuffle the button lights up amber with the same glow
              as the home page's ✦, then fades back */}
          {spins > 0 && !reduced && (
            <motion.span
              key={spins}
              aria-hidden
              className="pointer-events-none absolute -inset-px rounded-full border-[1.5px] border-[#ffe2a8] bg-[rgb(246_211_148/0.12)] shadow-[0_0_28px_4px_rgb(246_211_148/0.75),0_0_8px_rgb(255_226_168/0.9),inset_0_0_14px_rgb(246_211_148/0.45)]"
              // full brightness for a beat, then a slow fade
              initial={{ opacity: 1 }}
              animate={{ opacity: [1, 1, 0] }}
              transition={{ duration: 1.4, times: [0, 0.3, 1], ease: [0.4, 0, 0.2, 1] }}
            />
          )}
          {/* a full turn that overshoots and settles, plus a squash-and-pop */}
          <motion.span
            className="grid place-items-center"
            animate={{ rotate: spins * 360 }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: 'spring', stiffness: 170, damping: 13 }
            }
          >
            <motion.svg
              key={spins}
              aria-hidden
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={
                spins === 0 || reduced
                  ? false
                  : {
                      scale: 0.6,
                      color: '#ffe2a8',
                      filter:
                        'drop-shadow(0 0 7px rgb(255 226 168 / 1)) drop-shadow(0 0 2px rgb(255 240 210 / 1))',
                    }
              }
              animate={{
                scale: 1,
                color: '#f2f0ea',
                filter:
                  'drop-shadow(0 0 0px rgb(255 226 168 / 0)) drop-shadow(0 0 0px rgb(255 240 210 / 0))',
              }}
              transition={{
                scale: { type: 'spring', stiffness: 500, damping: 11 },
                default: { duration: 1.4, ease: [0.55, 0, 0.3, 1] },
              }}
            >
              <path d="M16 3h5v5" />
              <path d="M4 20 21 3" />
              <path d="M21 16v5h-5" />
              <path d="M15 15l6 6" />
              <path d="M4 4l5 5" />
            </motion.svg>
          </motion.span>
        </button>
      </div>

      {/* the title and place on the left, and ‹ 2 / 6 › at the right of
          the title's line, under the shuffle button. The place line runs
          beneath it, and can run wider than the print, so long places stay
          on one line. */}
      <figcaption className="relative mt-5">
        {/* "Crossing — Marunouchi, Tokyo": title on top, place beneath */}
        <span
          aria-live="polite"
          // brighter and a touch larger, with a soft dark shadow, so it holds
          // up against the moving water behind it
          className="block font-mono leading-relaxed tracking-[0.18em] uppercase [text-shadow:0_1px_10px_rgb(10_10_9/0.9),0_0_2px_rgb(10_10_9/0.8)]"
        >
          {/* (kept clear of the control while it's there) */}
          <span className={'block text-[13px] text-paper ' + (browse ? 'pr-[4.5rem]' : '')}>
            {title}
          </span>
          {place && (
            <span className="mt-0.5 block text-xs whitespace-nowrap text-mist">{place}</span>
          )}
        </span>

        {/* ‹ 2 / 6 ›: steps through the photos from this place */}
        <AnimatePresence initial={false}>
          {browse && browse.total > 1 && (
            <motion.div
              key="browse"
              role="group"
              aria-label={`Photos from ${browse.place}`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: reduced ? 0 : 0.4, ease: EASE_EDITORIAL }}
              // the buttons' 32px targets hang past the text, so the marks
              // line up with the title and the print's right edge
              className="absolute top-0 right-0 -mt-1.5 -mr-1 flex items-center font-mono text-xs text-link [text-shadow:0_1px_10px_rgb(10_10_9/0.9)]"
            >
              <StepButton onClick={() => browse.step(-1)} label={`Previous photo from ${browse.place}`}>
                ‹
              </StepButton>
              <span className="text-center whitespace-nowrap tabular-nums">
                {browse.at}/{browse.total}
              </span>
              <StepButton onClick={() => browse.step(1)} label={`Next photo from ${browse.place}`}>
                ›
              </StepButton>
            </motion.div>
          )}
        </AnimatePresence>
      </figcaption>
    </figure>
  )
}

function StepButton({
  onClick,
  label,
  children,
}: {
  onClick: () => void
  label: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      // a full-size target around a small mark
      // on hover the mark brightens to the star's gold, glowing softly
      // round its own shape
      className="group/step grid h-8 w-6 place-items-center text-base leading-none transition-colors duration-300 ease-editorial hover:text-[#ffe2a8] focus-visible:text-[#ffe2a8]"
    >
      <span
        aria-hidden
        className="transition-[transform,filter] duration-300 ease-editorial group-hover/step:scale-115 group-hover/step:drop-shadow-[0_0_3px_rgb(255_226_168/0.85)] group-focus-visible/step:drop-shadow-[0_0_3px_rgb(255_226_168/0.85)]"
      >
        {children}
      </span>
    </button>
  )
}
