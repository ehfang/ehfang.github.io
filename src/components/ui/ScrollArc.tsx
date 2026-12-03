import { useReducedMotion } from 'motion/react'
import { useId } from 'react'

interface ScrollArcProps {
  /** centre of the circle the text runs around, in px within the parent */
  cx: number
  cy: number
  /** radius of the text's circle */
  radius: number
}

const PHRASE = 'scroll down · '
// copies of the phrase along the slice
const COPIES = 3
// how fast the words drift along the curve, in px a second
const SPEED = 30
const FONT_SIZE = 12.5
// letter spacing, in em
const TRACKING = 0.3
// each character's advance: the face is monospaced, 0.6em a character
const ADVANCE = FONT_SIZE * (0.6 + TRACKING)
// how much of the slice, at each end, a letter takes to fade in or out
const FADE = 0.24

/*
 * The scroll prompt for the Photography page: "scroll down" drifting along a
 * slice of a circle concentric with the globe peeking up from the bottom of
 * the screen, so it reads as an orbit just above the horizon.
 *
 * Each letter is its own piece of text riding the curve, and fades in and
 * out as a whole as it reaches the ends of the slice, so no letter is ever
 * shown cut through. The browser runs the motion itself (SVG animation),
 * off the page's script, so it keeps going smoothly whatever else the page
 * is doing. Once a letter reaches the far end it starts again at the near
 * end, unseen, and since the phrase repeats the run never shows a seam.
 */
export function ScrollArc({ cx, cy, radius: r }: ScrollArcProps) {
  const reduced = useReducedMotion()
  const id = useId()
  const run = PHRASE.length * COPIES * ADVANCE // the slice's length
  const width = run
  const top = 30 // where the top of the circle sits in the slice
  const yAt = (x: number) => top + r - Math.sqrt(r * r - (x - width / 2) ** 2)
  // the circle is so large that the slice's length along the curve is all
  // but its width across
  const d = `M 0,${yAt(0)} A ${r},${r} 0 0 1 ${width},${yAt(width)}`
  const dur = run / SPEED

  const letters = [...PHRASE.repeat(COPIES)]
    .map((ch, i) => ({ ch, i }))
    .filter(({ ch }) => ch !== ' ')

  // with motion off, each letter holds where it starts, faded by position
  const still = (at: number) => {
    const t = at / run
    return Math.min(1, t / FADE, (1 - t) / FADE)
  }

  return (
    <svg
      aria-hidden
      width={width}
      height={48}
      className="pointer-events-none absolute overflow-visible"
      style={{ left: cx - width / 2, top: cy - r - top }}
    >
      <defs>
        <path id={id} d={d} />
      </defs>
      <g
        className="fill-paper font-mono font-medium uppercase"
        style={{
          fontSize: FONT_SIZE,
          // a soft glow, and a dark halo to lift it off the water
          filter:
            'drop-shadow(0 0 6px rgb(242 240 234 / 0.45)) drop-shadow(0 0 3px rgb(10 10 9 / 0.9))',
        }}
      >
        {letters.map(({ ch, i }) => {
          const at = (i + 0.5) * ADVANCE
          // start the letter's loop part way through, so at the start every
          // letter is already in its place along the run
          const begin = `${-at / SPEED}s`
          return (
            <text key={i} textAnchor="middle" opacity={reduced ? still(at) : 0}>
              <textPath href={`#${id}`} startOffset={at}>
                {ch}
                {!reduced && (
                  <>
                    <animate
                      attributeName="startOffset"
                      from={0}
                      to={run}
                      dur={`${dur}s`}
                      begin={begin}
                      repeatCount="indefinite"
                    />
                  </>
                )}
              </textPath>
              {!reduced && (
                <animate
                  attributeName="opacity"
                  values="0;1;1;0"
                  keyTimes={`0;${FADE};${1 - FADE};1`}
                  dur={`${dur}s`}
                  begin={begin}
                  repeatCount="indefinite"
                />
              )}
            </text>
          )
        })}
      </g>
    </svg>
  )
}
