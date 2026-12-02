import { site } from '../../data/site'

const linkClass =
  'text-link underline decoration-link/40 underline-offset-4 transition-[color,text-decoration-color,text-shadow] duration-500 ease-editorial hover:text-link-hover hover:decoration-link hover:[text-shadow:var(--glow-link)]'

export function Footer() {
  return (
    <footer className="border-t border-line-soft">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-6 py-10 md:flex-row md:items-center md:justify-between md:px-10">
        {/* contact on every page, so readers can reach out wherever they finish */}
        <p className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs tracking-[0.2em] text-ash uppercase">
          <span>Emily Fang — {site.location}</span>
          <a href={`mailto:${site.email}`} className={`${linkClass} normal-case tracking-[0.08em]`}>
            {site.email}
          </a>
          <a href={site.linkedin} target="_blank" rel="noreferrer" className={`${linkClass} normal-case tracking-[0.08em]`}>
            LinkedIn&thinsp;↗
          </a>
        </p>
        <p className="text-sm font-light text-ash">
          Designed &amp; built with <span className="text-mist">♥</span> by Emily
          Fang · 2025
        </p>
      </div>
    </footer>
  )
}
