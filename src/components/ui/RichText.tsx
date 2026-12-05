import { Fragment } from 'react'

/* the site's in-text link: underlined in the link colour, gold and glowing
   on hover or keyboard focus (as in the case studies and footer) */
const linkClass =
  'text-link underline decoration-link/40 underline-offset-4 transition-[color,text-decoration-color,text-shadow] duration-500 ease-editorial hover:text-link-hover hover:decoration-link hover:[text-shadow:var(--glow-link)] focus-visible:text-link-hover focus-visible:decoration-link focus-visible:[text-shadow:var(--glow-link)] focus-visible:outline-none'

/** `**bold**` spans inside one run of text */
function Bold({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-medium text-paper">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  )
}

/**
 * Renders a string whose `**bold**` spans get editorial emphasis and whose
 * `[label](https://…)` spans become links, opening in a new tab: used so
 * content files stay plain text.
 */
export function RichText({ text }: { text: string }) {
  // split keeps the captures: [text, label, url, text, label, url, …, text]
  const parts = text.split(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g)
  return (
    <>
      {parts.map((part, i) => {
        if (i % 3 === 0) return <Bold key={i} text={part} />
        if (i % 3 === 2) return null
        return (
          <Fragment key={i}>
            <a href={parts[i + 1]} target="_blank" rel="noreferrer" className={linkClass}>
              {part}
            </a>
          </Fragment>
        )
      })}
    </>
  )
}
