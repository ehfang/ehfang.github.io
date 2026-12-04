import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { site } from '../../data/site'
import { cn } from '../../lib/cn'
import { IconLink } from '../ui/IconLink'
import { EASE_EDITORIAL } from '../ui/Reveal'

const PHOTO_PATH = '/photography'
const WORK_PATH = '/work'

/* Home page sections for the phone/tablet menu, in page order. (On desktop
   they live in the left rail instead.) About is left out: it sits one screen
   below the hero, with the scroll badge pointing at it. */
const sections = [
  { id: 'research', label: 'Research' },
  { id: 'publications', label: 'Publications' },
  { id: 'skills', label: 'Skills' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
]

/* Every header link lights up the same way on hover or keyboard focus: the
   in-text links' gold, with a glow. (Photography, in colour, has its own.) */
const glowHover =
  'transition-[color,filter] duration-500 ease-editorial hover:text-link-hover hover:[filter:var(--glow-link-icon)] focus-visible:text-link-hover focus-visible:[filter:var(--glow-link-icon)] focus-visible:outline-none'

/* The header's icon links (home, contact): outline drawings at the weight
   of the profile icons, with the same gold and glow on hover. The padding
   makes a 42px target; the negative margin keeps it from widening the gaps
   between the header's items. */
const navIconClass = `-m-3 inline-flex p-3 text-paper ${glowHover}`
// LinkedIn and GitHub (IconLink) at the same size and stroke as these
const profileIcon = 'size-[18px] [&_g]:[stroke-width:1.6]'
const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/* The Photography link's mark: two prints, the back one tilted left and
   showing only where the front one doesn't cover it. Used as a mask, so
   only its shape counts; the colour comes from .prints-swirl. */
const printsSvg = (weight: number) =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='${weight}' stroke-linecap='round' stroke-linejoin='round'><defs><mask id='m' maskUnits='userSpaceOnUse' x='0' y='0' width='24' height='24'><rect width='24' height='24' fill='#fff' stroke='none'/><rect x='7.6' y='5.4' width='12.6' height='15.2' rx='1.2' transform='rotate(7 14 13)' fill='#000' stroke='#000'/></mask></defs><g mask='url(#m)'><rect x='3.2' y='3.6' width='12.6' height='15.2' rx='1.2' transform='rotate(-11 9.5 11.2)'/></g><g transform='rotate(7 14 13)'><rect x='7.6' y='5.4' width='12.6' height='15.2' rx='1.2'/><rect x='9.4' y='7.2' width='9' height='9.2' rx='.4'/></g></svg>`
const maskOf = (weight: number) =>
  ({
    '--prints-mask': `url("data:image/svg+xml,${encodeURIComponent(printsSvg(weight))}")`,
  }) as React.CSSProperties
const printsMask = maskOf(1.7)
// drawn bolder for the glow behind, so there's enough colour to blur
const printsGlowMask = maskOf(3.6)

/** The prints' shape (from `style`'s mask) filled with moving colour: the
    layers .prints-swirl turns and drifts. */
function Swirl({ style, className }: { style: React.CSSProperties; className?: string }) {
  return (
    <span aria-hidden style={style} className={cn('prints-swirl block', className)}>
      <span className="sw-wheel" />
      <span className="sw-blobs-a" />
      <span className="sw-blobs-b" />
    </span>
  )
}

export function Nav() {
  const { pathname } = useLocation()
  const onPhotography = pathname === PHOTO_PATH
  const onWork = pathname.startsWith(WORK_PATH)
  const [menuOpen, setMenuOpen] = useState(false)

  // lock scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  useEffect(() => setMenuOpen(false), [pathname])

  // the Photography mark's swirl holds still while the page scrolls (it
  // keeps its colours, just stops moving): animating it then cost frames on
  // the Photography page's scroll-driven globe
  useEffect(() => {
    const root = document.documentElement
    let timer = 0
    const onScroll = () => {
      root.classList.add('scrolling')
      clearTimeout(timer)
      timer = window.setTimeout(() => root.classList.remove('scrolling'), 250)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      clearTimeout(timer)
    }
  }, [])

  // the menu only exists below the lg breakpoint; close it (and unlock
  // scrolling) if the window is widened past it while open
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)')
    const close = () => wide.matches && setMenuOpen(false)
    wide.addEventListener('change', close)
    return () => wide.removeEventListener('change', close)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line-soft bg-ink/85 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:h-[72px] md:px-10"
      >
        <Link
          to="/"
          aria-label="Emily Fang — home"
          className={cn('font-brush text-[28px] leading-none text-paper', glowHover)}
        >
          <span aria-hidden>方</span>
        </Link>

        {/* desktop */}
        <div className="hidden items-center gap-8 lg:flex">
          {/* main destinations. Research is a home-page section, but it's the
              core content, so it's reachable from every page; the other
              sections live in the left rail (SectionRail) on desktop */}
          {/* home, as an icon: the 方 mark goes home too, but few would
              guess it. (Research, the core content, is the hero's first
              button, one click on.) Already home, it scrolls back to the
              top. */}
          <Link
            to="/"
            aria-label="Home"
            title="Home"
            aria-current={pathname === '/' ? 'page' : undefined}
            onClick={() => {
              if (pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className={navIconClass}
          >
            <svg viewBox="0 0 24 24" aria-hidden className="size-[18px]">
              <g {...stroke}>
                <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
              </g>
            </svg>
          </Link>
          {/* the home page's last section, which is otherwise a long scroll
              away. (Already home with #contact in the URL, the router sees
              no change, so scroll there ourselves.) */}
          <Link
            to="/#contact"
            aria-label="Contact"
            title="Contact"
            onClick={() => {
              if (pathname === '/')
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
            }}
            className={navIconClass}
          >
            <svg viewBox="0 0 24 24" aria-hidden className="size-[18px]">
              <g {...stroke}>
                <rect x="2.5" y="5" width="19" height="14" rx="2" />
                <path d="m3 6.5 9 6.5 9-6.5" />
              </g>
            </svg>
          </Link>
          {/* the outside profiles, after the ways to reach the site's own
              pages and contact: LinkedIn first, the one recruiters look for.
              Drawn at the header icons' size and weight. */}
          <IconLink
            icon="linkedin"
            href={site.linkedin}
            label="LinkedIn"
            className="-m-3 size-auto p-3"
            iconClassName={profileIcon}
          />
          <IconLink
            icon="github"
            href={site.github}
            label="GitHub"
            className="-m-3 size-auto p-3"
            iconClassName={profileIcon}
          />
          <Link
            to={WORK_PATH}
            aria-current={onWork ? 'page' : undefined}
            className={cn(
              'font-mono text-xs tracking-[0.18em] text-paper uppercase underline-offset-[6px] hover:decoration-link-hover',
              glowHover,
              onWork && 'underline decoration-paper',
            )}
          >
            Case studies
          </Link>
          {/* not underlined: in the header an underline marks the page
              you're on. The arrow says it opens elsewhere (a PDF). */}
          <a
            href={site.resume}
            target="_blank"
            rel="noreferrer"
            className={cn('font-mono text-xs tracking-[0.18em] text-paper uppercase', glowHover)}
          >
            Resume<span aria-hidden className="ml-[0.12em]">↗</span>
          </a>
          {/* Photography, a world of its own: set apart by a divider, and the
              one thing in the header in colour. Two prints, in swirling
              pastel, with a blurred copy behind them for a glow in the same
              colours, which brightens on hover (and stays bright on the
              page itself). */}
          <span aria-hidden className="h-[18px] w-px bg-paper/20" />
          <Link
            to={PHOTO_PATH}
            aria-label="Photography"
            title="Photography"
            aria-current={onPhotography ? 'page' : undefined}
            className="group relative -m-3 inline-flex p-3 focus-visible:outline-none"
          >
            {/* the glow: a bolder copy, blurred. (The blur sits on a wrapper:
                on the masked element itself it would blur the colour before
                the mask cut it out, leaving a sharp outline, not a glow.) */}
            <span
              aria-hidden
              className={cn(
                'absolute inset-3 transition-[opacity,filter,scale] duration-500 ease-editorial group-hover:scale-115 group-hover:opacity-100 group-hover:blur-[6px] group-focus-visible:scale-115 group-focus-visible:opacity-100 group-focus-visible:blur-[6px]',
                onPhotography ? 'scale-115 opacity-100 blur-[6px]' : 'opacity-60 blur-[3px]',
              )}
            >
              <Swirl style={printsGlowMask} className="size-full" />
            </span>
            <Swirl style={printsMask} className="size-[22px]" />
          </Link>
        </div>

        {/* mobile trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="flex h-10 w-10 flex-col items-center justify-center gap-[7px] lg:hidden"
        >
          <span
            className={cn(
              'h-px w-6 bg-paper transition-transform duration-500 ease-editorial',
              menuOpen && 'translate-y-[4px] rotate-45',
            )}
          />
          <span
            className={cn(
              'h-px w-6 bg-paper transition-transform duration-500 ease-editorial',
              menuOpen && '-translate-y-[4px] -rotate-45',
            )}
          />
        </button>
      </nav>

      {/* mobile overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
            className="absolute inset-x-0 top-full z-40 flex h-[calc(100svh-4rem)] flex-col justify-between overflow-y-auto bg-ink px-6 pt-12 pb-10 md:h-[calc(100svh-72px)] md:px-10 lg:hidden"
          >
            <div className="flex flex-col gap-7">
              {sections.map(({ id, label }, i) => (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.08 * i,
                    ease: EASE_EDITORIAL,
                  }}
                >
                  <Link
                    to={`/#${id}`}
                    onClick={() => setMenuOpen(false)}
                    className="text-4xl font-extralight tracking-[-0.02em] text-paper"
                  >
                    {label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4, ease: EASE_EDITORIAL }}
                className="flex flex-col gap-7 border-t border-line-soft pt-7"
              >
                {/* separate pages, set apart below the divider */}
                <Link
                  to={WORK_PATH}
                  onClick={() => setMenuOpen(false)}
                  className="text-4xl font-extralight tracking-[-0.02em] text-paper"
                >
                  Case studies&thinsp;<span aria-hidden className="text-ash">→</span>
                </Link>
                <Link
                  to={PHOTO_PATH}
                  onClick={() => setMenuOpen(false)}
                  className="font-serif text-4xl tracking-[0.01em] text-paper"
                >
                  Photography
                </Link>
              </motion.div>
            </div>
            <motion.a
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.48, ease: EASE_EDITORIAL }}
              href={site.resume}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[12px] tracking-[0.2em] text-mist uppercase"
            >
              Resume ↗
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
