import { useEffect } from 'react'
import Markdown, { type Components } from 'react-markdown'
import { Link, Navigate, useParams } from 'react-router-dom'
import remarkGfm from 'remark-gfm'
import { GlowField } from '../components/fx/GlowField'
import { Pill } from '../components/ui/Pill'
import { Reveal } from '../components/ui/Reveal'
import { caseStudies } from '../data/caseStudies'
import { caseStudyImage, caseStudyMarkdown } from '../lib/caseStudyContent'

const linkClass =
  'text-link underline decoration-link/40 underline-offset-4 transition-[color,text-decoration-color,text-shadow] duration-500 ease-editorial hover:text-link-hover hover:decoration-link hover:[text-shadow:var(--glow-link)]'

/* Element styling for the Markdown write-ups. Figures are a paragraph that
   holds an image (optionally followed by an italic caption line). */
const components: Components = {
  h2: ({ children }) => (
    <h2 className="mt-20 mb-6 text-[clamp(1.75rem,3.2vw,2.4rem)] leading-tight font-extralight tracking-[-0.015em] text-paper">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-12 mb-4 text-xl leading-snug font-normal text-paper md:text-2xl">
      {children}
    </h3>
  ),
  p: ({ node, children }) => {
    const isFigure = node?.children.some(
      (c) => c.type === 'element' && c.tagName === 'img',
    )
    return isFigure ? (
      <figure className="cs-figure my-10">{children}</figure>
    ) : (
      <p className="my-5 text-[17px] leading-[1.75] font-light text-mist">{children}</p>
    )
  },
  img: ({ src, alt }) => (
    <img
      src={caseStudyImage(typeof src === 'string' ? src : undefined)}
      alt={alt ?? ''}
      loading="lazy"
      className="block w-full border border-line-soft bg-ink-2"
    />
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  strong: ({ children }) => (
    <strong className="font-medium text-paper">{children}</strong>
  ),
  a: ({ href, children }) => {
    const external = href?.startsWith('http')
    return (
      <a
        href={href}
        className={linkClass}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {children}
      </a>
    )
  },
  ul: ({ children }) => (
    <ul className="my-5 space-y-3 text-[17px] leading-[1.7] font-light text-mist">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="cs-ol my-5 space-y-3 text-[17px] leading-[1.7] font-light text-mist">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="cs-li">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-8 border-l border-line pl-6 font-serif text-2xl leading-relaxed tracking-[0.04em] text-paper italic md:text-[1.7rem] [&_p]:my-0 [&_p]:font-serif [&_p]:text-inherit [&_p]:[font-size:inherit] [&_p]:[letter-spacing:inherit] [&_p]:leading-relaxed">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-16 border-0 border-t border-line-soft" />,
  table: ({ children }) => (
    <div className="cs-table my-8 overflow-x-auto">
      <table className="w-full border-collapse text-left text-[15px] leading-relaxed font-light text-mist">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-line px-3 py-3 font-mono text-xs font-normal tracking-[0.16em] text-ash uppercase first:pl-0">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-line-soft px-3 py-3 align-top first:pl-0">{children}</td>
  ),
  code: ({ children }) => (
    <code className="font-mono text-[0.9em] text-paper">{children}</code>
  ),
}

export function CaseStudy() {
  const { slug } = useParams()
  const index = caseStudies.findIndex((c) => c.slug === slug)
  const cs = caseStudies[index]
  const body = slug ? caseStudyMarkdown(slug) : undefined

  useEffect(() => {
    if (cs) document.title = `${cs.title} — Emily Fang`
  }, [cs])

  if (!cs || !body) return <Navigate to="/work" replace />

  const next = caseStudies[(index + 1) % caseStudies.length]

  return (
    <main className="relative">
      <GlowField variant="c" />
      {/* back button sits at the page's left edge, in line with the logo */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-6 pt-24 md:px-10 md:pt-28">
        <Reveal immediate>
          <Pill variant="outline" to="/work" className="h-10 px-5">
            <span aria-hidden>←</span> All case studies
          </Pill>
        </Reveal>
      </div>
      <article className="relative z-10 mx-auto max-w-[820px] px-6 pt-10 pb-24 md:px-10 md:pt-14 md:pb-32">
        <Reveal immediate>
          <p className="font-mono text-xs tracking-[0.2em] text-ash uppercase">
            {String(index + 1).padStart(2, '0')} · {cs.kind}
          </p>
          <h1 className="mt-5 text-[clamp(2.4rem,6vw,4.25rem)] leading-[1.04] font-extralight tracking-[-0.02em] text-paper">
            {cs.title}
          </h1>
          <p className="mt-7 font-serif text-[clamp(1.45rem,2.5vw,1.85rem)] leading-[1.35] tracking-[0.04em] text-mist italic">
            {cs.subtitle}
          </p>
        </Reveal>

        <Reveal immediate delay={0.15} className="cs-body mt-14">
          <Markdown remarkPlugins={[remarkGfm]} components={components}>
            {body}
          </Markdown>
        </Reveal>

        <nav
          aria-label="Next case study"
          className="mt-24 border-t border-line-soft pt-10"
        >
          <p className="font-mono text-xs tracking-[0.2em] text-ash uppercase">Next case study</p>
          <Link
            to={`/work/${next.slug}`}
            className="group mt-4 inline-block text-2xl font-light tracking-[-0.01em] text-paper md:text-3xl"
          >
            <span className="underline decoration-line underline-offset-8 transition-colors duration-500 ease-editorial group-hover:decoration-paper">
              {next.title}
            </span>{' '}
            <span aria-hidden className="text-ash">→</span>
          </Link>
        </nav>
      </article>
    </main>
  )
}
