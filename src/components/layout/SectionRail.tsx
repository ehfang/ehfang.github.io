import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useActiveSection } from '../../hooks/useActiveSection'
import { cn } from '../../lib/cn'

/* The home page's sections, in page order. */
const sections = [
  { id: 'about', label: 'About' },
  { id: 'research', label: 'Research' },
  { id: 'publications', label: 'Publications' },
  { id: 'skills', label: 'Skills' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
]

/** how long the rail stays open after the last scroll movement */
const LINGER_MS = 1100

/**
 * Desktop "you are here" rail for the home page. Hidden over the hero (which
 * already says "scroll down"), then it sits in the left margin as a column of
 * hairline ticks with the current section named. While the page is scrolling
 * (or the rail is hovered or focused) it unfurls: ticks lengthen and every
 * label drifts in, one after another, top to bottom; once scrolling stops it
 * folds back up in reverse order. The home page reserves this margin (see
 * .home-rail-space in index.css), so the open rail doesn't cover the text.
 * Below lg the mobile menu covers navigation.
 */
export function SectionRail() {
  const ids = useMemo(() => sections.map((s) => s.id), [])
  const active = useActiveSection(ids)
  const [shown, setShown] = useState(false)
  const [scrolling, setScrolling] = useState(false)
  const idle = useRef<number | undefined>(undefined)

  useEffect(() => {
    const update = () => setShown(window.scrollY > window.innerHeight * 0.6)
    const onScroll = () => {
      update()
      setScrolling(true)
      window.clearTimeout(idle.current)
      idle.current = window.setTimeout(() => setScrolling(false), LINGER_MS)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', update)
      window.clearTimeout(idle.current)
    }
  }, [])

  const count = sections.length

  return (
    <nav
      aria-label="Sections"
      aria-hidden={!shown}
      data-open={scrolling || undefined}
      className={cn(
        'section-rail fixed top-1/2 left-0 z-30 hidden -translate-y-1/2 transition-opacity duration-700 ease-editorial lg:block',
        shown ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      <ol className="flex flex-col gap-3 py-2 pl-10">
        {sections.map(({ id, label }, i) => {
          const isActive = active === id
          return (
            <li
              key={id}
              // stagger: top-down while opening, bottom-up while closing
              style={{ '--i': i, '--ri': count - 1 - i } as CSSProperties}
            >
              <a
                href={`#${id}`}
                tabIndex={shown ? 0 : -1}
                aria-current={isActive ? 'location' : undefined}
                data-active={isActive || undefined}
                className="rail-link flex h-8 items-center gap-4 pr-4 font-mono text-xs uppercase"
              >
                {/* fixed-width slot, so every label starts on the same line */}
                <span aria-hidden className="flex w-6 shrink-0 items-center">
                  {isActive ? (
                    // the current section gets the site's amber sparkle
                    <span key={id} className="rail-spark">✦</span>
                  ) : (
                    <span className="rail-tick h-px" />
                  )}
                </span>
                <span className="rail-label whitespace-nowrap">{label}</span>
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
