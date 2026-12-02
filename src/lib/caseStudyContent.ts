/* Loads the case-study Markdown and figures at build time. Kept apart from
   src/data/caseStudies.ts because import.meta.glob only exists inside Vite,
   and that data file is also read by vite.config.ts in plain Node. */

const markdown = import.meta.glob('../content/case-studies/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const images = import.meta.glob('../content/case-studies/images/*', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>

export function caseStudyMarkdown(slug: string): string | undefined {
  return markdown[`../content/case-studies/${slug}.md`]
}

/** Resolves an image reference from the Markdown (by file name) to its built URL. */
export function caseStudyImage(src: string | undefined): string | undefined {
  if (!src) return undefined
  if (/^(https?:)?\/\//.test(src)) return src
  const name = src.split('/').pop()
  return images[`../content/case-studies/images/${name}`] ?? src
}
