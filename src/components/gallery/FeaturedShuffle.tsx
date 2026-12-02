import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { Photo } from '../../data/photos'
import { EASE_EDITORIAL } from '../ui/Reveal'

/** A different photo than `not`, picked at random. */
function pickOther(count: number, not: number) {
  if (count < 2) return 0
  const i = Math.floor(Math.random() * (count - 1))
  return i >= not ? i + 1 : i
}

/** Random tilt in degrees, so no two deals land quite the same way. */
const tilt = () => (Math.random() * 2 - 1) * 3

interface FeaturedShuffleProps {
  photos: Photo[]
}

/*
 * One print from the gallery, shown on top of a small stack. It's a random
 * photo on every visit; Shuffle flicks the top print away and deals the next
 * one down onto the stack. The print itself isn't a link: the full-size
 * version is a scroll away in the gallery.
 */
export function FeaturedShuffle({ photos }: FeaturedShuffleProps) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * photos.length),
  )
  const [angle, setAngle] = useState(tilt)
  const [spins, setSpins] = useState(0)
  // the next photo is chosen (and its file fetched) ahead of time, so a
  // shuffle never shows a half-loaded print
  const next = useRef(pickOther(photos.length, index))

  useEffect(() => {
    const img = new Image()
    img.src = photos[next.current].src
  }, [index, photos])

  const shuffle = () => {
    const to = next.current
    next.current = pickOther(photos.length, to)
    setIndex(to)
    setAngle(tilt())
    setSpins((s) => s + 1)
  }

  const photo = photos[index]
  const [title, place] = photo.caption.split(' — ')

  return (
    <figure className="pointer-events-auto">
      <div className="relative aspect-[2/3]">
        {/* the stack underneath: two blank prints, slightly askew */}
        <div
          aria-hidden
          className="absolute inset-0 translate-x-2 translate-y-1.5 rotate-[4deg] border border-line-soft bg-ink-2/80"
        />
        <div
          aria-hidden
          className="absolute inset-0 -translate-x-1.5 translate-y-1 -rotate-[3deg] border border-line-soft bg-ink-2/90"
        />

        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0 overflow-hidden shadow-[0_30px_80px_-20px_rgb(0_0_0/0.75)]"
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
              className="h-full w-full object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* sits on the stack, not the print, so it stays put while the
            print flies off; the dark glass keeps it readable on bright photos */}
        <button
          type="button"
          onClick={shuffle}
          aria-label="Shuffle to another photo"
          title="Shuffle"
          className="absolute right-4 bottom-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-paper/35 bg-ink/55 text-paper backdrop-blur-sm transition-colors duration-500 ease-editorial hover:border-paper hover:bg-ink/70"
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

      <figcaption className="mt-5">
        {/* "Crossing — Marunouchi, Tokyo": title on top, place beneath */}
        <span
          aria-live="polite"
          className="font-mono text-xs leading-relaxed tracking-[0.18em] uppercase"
        >
          <span className="block text-mist">{title}</span>
          {place && <span className="block text-ash">{place}</span>}
        </span>
      </figcaption>
    </figure>
  )
}
