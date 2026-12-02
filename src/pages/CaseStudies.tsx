import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { GlowField } from '../components/fx/GlowField'
import { Reveal } from '../components/ui/Reveal'
import { caseStudies } from '../data/caseStudies'
import { cn } from '../lib/cn'
import { caseStudyImage } from '../lib/caseStudyContent'

export function CaseStudies() {
  useEffect(() => {
    document.title = 'Case studies — Emily Fang'
  }, [])

  return (
    <main className="relative">
      <GlowField variant="b" />
      <div className="relative z-10 mx-auto max-w-[1200px] px-6 pt-36 pb-28 md:px-10 md:pt-48 md:pb-40">
        <Reveal immediate>
          <div className="flex items-baseline gap-5 font-mono text-xs tracking-[0.22em] text-ash uppercase">
            <span>Case studies</span>
            <span aria-hidden className="h-px flex-1 self-center bg-line-soft" />
          </div>
          <h1 className="mt-7 text-[clamp(2.6rem,6.5vw,5rem)] leading-[1.02] font-extralight tracking-[-0.02em]">
            Selected{' '}
            <span className="font-serif tracking-[0.03em] italic">work</span>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed font-light text-balance text-mist lg:max-w-none lg:whitespace-nowrap">
            Write-ups of four projects: the problem, what I did, what I
            found, and what I’d do differently.
          </p>
        </Reveal>

        <ol className="mt-16 md:mt-24">
          {caseStudies.map((cs, i) => (
            <li key={cs.slug}>
              <Reveal delay={0.05} immediate={i < 2}>
                <Link
                  to={`/work/${cs.slug}`}
                  className="group grid gap-6 border-t border-line-soft py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-12 md:py-16"
                >
                  <div
                    className={cn(
                      'overflow-hidden border border-line-soft',
                      'bg-ink-2',
                    )}
                  >
                    <img
                      src={caseStudyImage(cs.cover)}
                      alt={cs.coverAlt}
                      loading={i < 2 ? 'eager' : 'lazy'}
                      className={cn(
                        'aspect-[16/10] w-full transition-transform duration-700 ease-editorial group-hover:scale-[1.02]',
                        cs.coverFit === 'contain' ? 'object-contain p-3' : 'object-cover object-top',
                      )}
                    />
                  </div>
                  <div className="flex flex-col">
                    <p className="font-mono text-xs leading-loose tracking-[0.18em] text-ash uppercase">
                      {String(i + 1).padStart(2, '0')} · {cs.kind}
                    </p>
                    <h2 className="mt-4 text-2xl leading-snug font-light tracking-[-0.01em] text-paper transition-transform duration-700 ease-editorial group-hover:translate-x-2 md:text-3xl">
                      {cs.title}
                    </h2>
                    <p className="mt-4 text-[15px] leading-relaxed font-light text-mist">
                      {cs.subtitle}
                    </p>
                    <p className="mt-5 font-mono text-xs tracking-[0.16em] text-ash uppercase">
                      {cs.role} · {cs.dates}
                    </p>
                    <span className="mt-6 inline-block self-start py-1 font-mono text-xs tracking-[0.18em] text-link uppercase underline decoration-link/40 underline-offset-[6px] transition-[color,text-decoration-color,text-shadow] duration-500 ease-editorial group-hover:text-link-hover group-hover:decoration-link group-hover:[text-shadow:var(--glow-link)]">
                      Read case study <span aria-hidden>→</span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </main>
  )
}
