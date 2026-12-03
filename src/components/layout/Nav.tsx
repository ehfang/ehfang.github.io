import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { site } from '../../data/site'
import { cn } from '../../lib/cn'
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
          className="font-brush text-[28px] leading-none text-paper transition-colors duration-500 ease-editorial hover:text-mist"
        >
          <span aria-hidden>方</span>
        </Link>

        {/* desktop */}
        <div className="hidden items-center gap-8 lg:flex">
          {/* main destinations. Research is a home-page section, but it's the
              core content, so it's reachable from every page; the other
              sections live in the left rail (SectionRail) on desktop */}
          <Link
            to="/#research"
            // already home with #research in the URL: the router sees no
            // change, so scroll there ourselves
            onClick={() => {
              if (pathname === '/')
                document.getElementById('research')?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="font-mono text-xs tracking-[0.18em] text-paper uppercase transition-colors duration-500 ease-editorial hover:text-mist"
          >
            Research
          </Link>
          <Link
            to={WORK_PATH}
            aria-current={onWork ? 'page' : undefined}
            className={cn(
              'font-mono text-xs tracking-[0.18em] text-paper uppercase underline-offset-[6px] transition-colors duration-500 ease-editorial hover:text-mist',
              onWork && 'underline decoration-paper',
            )}
          >
            Case studies
          </Link>
          <a
            href={site.resume}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-xs tracking-[0.18em] text-ash uppercase transition-colors duration-500 ease-editorial hover:text-paper"
          >
            Resume&thinsp;↗
          </a>
          <Link
            to={PHOTO_PATH}
            className={cn(
              'inline-flex h-9 items-center rounded-full border-[1.5px] px-5 font-mono text-xs font-medium tracking-[0.18em] uppercase transition-colors duration-500 ease-editorial',
              onPhotography
                ? 'border-paper bg-paper text-ink'
                : 'border-paper/45 text-paper hover:border-paper',
            )}
          >
            Photography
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
