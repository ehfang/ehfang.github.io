import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { LiquidIridescence } from '../fx/LiquidIridescence'
import { site } from '../../data/site'
import { Pill } from '../ui/Pill'
import { EASE_EDITORIAL } from '../ui/Reveal'
import { ScrollBadge } from '../ui/ScrollBadge'
import { Floating, FloatingElement } from './Floating'

/** Line that rises out of an overflow-hidden wrapper on load. */
function Rise({
  children,
  delay = 0,
}: {
  children: ReactNode
  delay?: number
}) {
  const reduced = useReducedMotion()
  return (
    <div className="overflow-hidden pb-[0.06em]">
      <motion.div
        initial={reduced ? false : { y: '110%' }}
        animate={{ y: 0 }}
        transition={{ duration: 1.4, delay, ease: EASE_EDITORIAL }}
      >
        {children}
      </motion.div>
    </div>
  )
}

function Fade({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  )
}

const fragmentClass =
  'pointer-events-none font-mono text-xs uppercase tracking-[0.24em] text-mist whitespace-nowrap'

/* fragments only appear with real vertical room (≥720px) so they never
   collide with the name block on short viewports */
const fragmentVis = 'hidden md:tall:block'

export function FloatingHero() {
  return (
    <div className="relative">
      {/* The canvas overruns the section it belongs to and drains away across
          the seam, so the water thins into the next section instead of
          stopping on its boundary. The dissolve is longer than the overrun, so
          it begins above the seam and finishes below it and the join never
          reads as a line. The section clips its own overflow for the drifting
          fragments, which is why the canvas sits outside it rather than
          stretching within it. */}
      <LiquidIridescence
        dim={0.58}
        fadeBottom="clamp(420px,52vw,980px)"
        className="bottom-[calc(clamp(280px,34vw,640px)*-1)]"
      />

      <section
        aria-label="Introduction"
        className="relative flex min-h-svh flex-col overflow-hidden"
      >
      <Floating
        sensitivity={1}
        className="relative z-10 flex flex-1 flex-col justify-end px-6 pt-28 pb-24 md:px-10 md:pb-20"
      >
        {/* ghosted 方 watermark — Fang, drifting at depth */}
        <FloatingElement
          depth={2.2}
          className={`pointer-events-none top-[24%] right-[23%] ${fragmentVis}`}
        >
          <Fade delay={1.2}>
            <span
              aria-hidden
              className="block font-brush leading-none select-none"
              style={{
                fontSize: 'clamp(200px, 40vh, 420px)',
                color: 'transparent',
                WebkitTextStroke: '2px rgb(242 240 234 / 0.13)',
              }}
            >
              方
            </span>
          </Fade>
        </FloatingElement>

        {/* meta fragments, each at its own parallax depth, in zones the
            name block never reaches */}
        <FloatingElement depth={1.6} className={`top-[26%] right-[38%] ${fragmentVis}`}>
          <Fade delay={1.0}>
            <p className={fragmentClass}>PhD · Industrial &amp; Systems Engineering</p>
          </Fade>
        </FloatingElement>
        <FloatingElement depth={2.4} className={`top-[44%] right-[22%] ${fragmentVis}`}>
          <Fade delay={1.15}>
            <p className={fragmentClass}>NC State University</p>
          </Fade>
        </FloatingElement>
        <FloatingElement depth={3} className={`top-[64%] right-[29%] ${fragmentVis}`}>
          <Fade delay={1.3}>
            <p className={fragmentClass}>Raleigh · {site.coordinates}</p>
          </Fade>
        </FloatingElement>
        <FloatingElement
          depth={1.2}
          className={`right-[10%] bottom-[24%] hidden lg:tall:block`}
        >
          <Fade delay={1.45}>
            <p className="pointer-events-none font-serif text-3xl text-mist/80 italic">
              making tech more human
            </p>
          </Fade>
        </FloatingElement>

        {/* the name field — static so it stays anchored while the accents drift */}
        <div className="mx-auto w-full max-w-[1440px]">
          {/* -ml cancels Switzer's left side bearing on the display caps, so
              EMILY/FANG optically align with the mono line and pills below
              instead of sitting ~9-17px inset. In em so it tracks the clamp;
              0.085 splits the hinted bearing across the clamp's range
              (0.081em at 111px, 0.089em at the 192px cap) — under 1px off at
              either end. */}
          <h1 className="-ml-[0.085em] text-[clamp(3.5rem,min(13.5vw,20svh),12rem)] leading-[0.88] font-extralight tracking-[-0.035em] uppercase">
            <Rise delay={0.35}>
              <span className="block">Emily</span>
            </Rise>
            <Rise delay={0.5}>
              <span className="flex items-baseline gap-6">
                Fang
                <span className="hidden font-serif text-[clamp(1.25rem,2vw,1.75rem)] tracking-[0.03em] normal-case italic text-mist sm:inline">
                  &amp; photography
                </span>
              </span>
            </Rise>
          </h1>

          <Fade delay={0.75} className="mt-8 max-w-xl">
            <p className="font-mono text-xs tracking-[0.22em] text-paper uppercase">
              {site.role}
            </p>
            <p className="mt-4 text-base leading-relaxed font-light text-mist">
              {site.heroDescription}
            </p>
          </Fade>

          <Fade delay={0.95} className="mt-10 flex flex-wrap items-center gap-4">
            <Pill variant="solid" href="#research">
              View research <span aria-hidden>↓</span>
            </Pill>
            <Pill variant="outline" to="/work">
              Case studies <span aria-hidden>→</span>
            </Pill>
            <Pill variant="outline" to="/photography">
              Photography <span aria-hidden>→</span>
            </Pill>
          </Fade>
        </div>
      </Floating>

      {/* rotating scroll badge — bottom-right; visible on phones too */}
      <Fade
        delay={1.6}
        className="absolute right-8 bottom-8 z-10 hidden [@media(min-height:560px)]:block"
      >
        <ScrollBadge />
      </Fade>
      </section>
    </div>
  )
}
