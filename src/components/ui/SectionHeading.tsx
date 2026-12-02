import { Reveal } from './Reveal'

interface SectionHeadingProps {
  title: string
  /** trailing word set in serif italic — the editorial counterpoint */
  accent?: string
}

/**
 * Editorial section opener: a whisper-weight display title with an optional serif italic accent.
 */
export function SectionHeading({ title, accent }: SectionHeadingProps) {
  return (
    <Reveal className="mb-14 md:mb-20">
      <h2 className="text-[clamp(2.4rem,5.5vw,4.25rem)] leading-[1.02] font-extralight tracking-[-0.02em]">
        {title}
        {accent && (
          <>
            {' '}
            <span className="font-serif tracking-[0.03em] italic">{accent}</span>
          </>
        )}
      </h2>
    </Reveal>
  )
}
