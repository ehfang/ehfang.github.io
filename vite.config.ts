import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
// .js extensions: tsconfig.node.json uses nodenext resolution, which requires
// them on relative ESM imports (TypeScript maps them back to the .ts sources)
import { aboutParagraphs, education } from './src/data/about.js'
import { caseStudies } from './src/data/caseStudies.js'
import { publications } from './src/data/publications.js'
import { research } from './src/data/research.js'
import { site } from './src/data/site.js'

const SITE_URL = 'https://ehfang.github.io/'
const RESUME_FILE = 'UXR_EmilyFang.pdf'
const CV_FILE = 'CV_EmilyFang.pdf'

/* Both documents keep stable filenames, so a reader who opened an older copy —
   or a link preview that cached one — can be served it again from cache. This
   stamps each URL with a digest of that file's own bytes, so replacing a PDF
   changes its query string on the next build and nothing can go stale by being
   forgotten. Empty if the file is missing, which just drops the stamp rather
   than failing the build. */
const digest = (file: string) => {
  try {
    const bytes = readFileSync(resolve(__dirname, 'public', file))
    return createHash('sha256').update(bytes).digest('hex').slice(0, 8)
  } catch {
    return ''
  }
}

const resumeVersion = digest(RESUME_FILE)
const cvVersion = digest(CV_FILE)
const stamped = (file: string, v: string) => `/${file}${v ? `?v=${v}` : ''}`

/* The app renders entirely in the browser, so anything that fetches the page
   without running JavaScript — AI assistants, LLM screening tools, simple
   crawlers — sees only an empty <div id="root">. These two blocks give those
   readers the real content. Both are generated from src/data at build time so
   they can never drift from what the site actually shows. */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** strip the **bold** and [label](url) markup the About section renders
    itself, keeping the labels */
const plain = (s: string) =>
  s.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '$1')

function structuredData() {
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: SITE_URL,
    jobTitle: site.role,
    description: plain(aboutParagraphs[0]),
    email: `mailto:${site.email}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Raleigh',
      addressRegion: 'NC',
      addressCountry: 'US',
    },
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'North Carolina State University',
    },
    alumniOf: education.map((e) => ({
      '@type': 'CollegeOrUniversity',
      name: e.school,
      description: `${e.degree} (${e.dates})`,
    })),
    knowsAbout: [
      'Human Factors Engineering',
      'Human-Computer Interaction',
      'User Experience Research',
      'Augmented Reality',
      'Virtual Reality',
      'Mixed-Methods Research',
    ],
    sameAs: [site.linkedin, site.orcid, site.instagram],
  }

  // only published work is a ScholarlyArticle; work under review or in
  // preparation has no venue of record to claim
  const articles = publications
    .filter((p) => !p.status)
    .map((p) => ({
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    name: p.title,
    datePublished: p.year,
    isPartOf: { '@type': 'Periodical', name: p.venue },
    url: p.url,
    // the full byline stays verbatim; only Emily is modelled as a Person so
    // co-author names are never mangled by naive parsing
    author: { '@type': 'Person', name: site.name },
      creditText: p.authors,
    }))

  return JSON.stringify([person, ...articles])
}

function noscriptShell() {
  const bio = aboutParagraphs.map((p) => `<p>${esc(plain(p))}</p>`).join('')
  const edu = education
    .map((e) => `<li>${esc(e.degree)} — ${esc(e.school)}, ${esc(e.dates)}</li>`)
    .join('')
  const pubs = publications
    .map((p) => {
      const title = p.url
        ? `<a href="${esc(p.url)}">${esc(p.title)}</a>`
        : esc(p.title)
      const where = p.venue ? `<em>${esc(p.venue)}</em>, ` : ''
      return (
        `<li>${title} — ${esc(p.authors)}. ${where}${esc(p.status || p.year)}.` +
        (p.award ? ` ${esc(p.award)}.` : '') +
        `</li>`
      )
    })
    .join('')
  const proj = research
    .map(
      (r) =>
        `<li><strong>${esc(r.title)}</strong> — ${esc(r.role)}, ${esc(r.dates)}</li>`,
    )
    .join('')

  const cases = caseStudies
    .map(
      (c) =>
        `<li><a href="/work/${esc(c.slug)}">${esc(c.title)}</a> — ${esc(c.subtitle)} (${esc(c.role)}, ${esc(c.dates)})</li>`,
    )
    .join('')

  return `<div style="max-width:70ch;margin:0 auto;padding:2rem;font-family:system-ui,sans-serif;color:#e8e6e1;background:#0a0a09">
<h1>${esc(site.name)}</h1>
<p><strong>${esc(site.role)}</strong> — ${esc(site.heroDescription)}, ${esc(site.location)}</p>
${bio}
<h2>Education</h2><ul>${edu}</ul>
<h2>Case studies</h2><ul>${cases}</ul>
<h2>Research</h2><ul>${proj}</ul>
<h2>Publications</h2><ol>${pubs}</ol>
<h2>Contact</h2>
<ul>
<li>Email: <a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>
<li>LinkedIn: <a href="${esc(site.linkedin)}">${esc(site.linkedinLabel)}</a></li>
<li>Instagram: <a href="${esc(site.instagram)}">${esc(site.instagramHandle)}</a></li>
<li>Resume: <a href="${stamped(RESUME_FILE, resumeVersion)}">${esc(RESUME_FILE)}</a></li>
<li>CV: <a href="${stamped(CV_FILE, cvVersion)}">${esc(CV_FILE)}</a></li>
<li>ORCID: <a href="${esc(site.orcid)}">${esc(site.orcidId)}</a></li>
</ul>
<p>This page requires JavaScript for its full interactive version.</p>
</div>`
}

// GitHub Pages:
//  - user/org site (username.github.io) or custom domain -> base: '/'
//  - project site (username.github.io/repo-name)         -> base: '/repo-name/'
export default defineConfig({
  base: '/',
  define: {
    __RESUME_V__: JSON.stringify(resumeVersion),
    __CV_V__: JSON.stringify(cvVersion),
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'machine-readable-shell',
      transformIndexHtml() {
        return [
          {
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            children: structuredData(),
            injectTo: 'head' as const,
          },
          {
            tag: 'noscript',
            children: noscriptShell(),
            injectTo: 'body-prepend' as const,
          },
        ]
      },
    },
    {
      // GitHub Pages serves 404.html for unknown paths; shipping the SPA
      // shell there keeps any other deep link working. The known routes also
      // get their own copy of the shell, so they are served with a 200 status
      // instead of a 404 (link previews, link checkers and search engines treat
      // a 404 as a broken page even though the app renders). Pages are written
      // as <name>.html, which GitHub Pages serves without a trailing-slash
      // redirect (Nav compares the pathname to '/photography' exactly). /work
      // keeps a folder because its case studies live under it; Nav matches it
      // with startsWith, so the '/work/' redirect is harmless.
      name: 'spa-github-pages-fallback',
      closeBundle() {
        const dist = (p: string) => resolve(__dirname, 'dist', p)
        const shell = dist('index.html')
        const copies = [
          '404.html',
          'work/index.html',
          'photography.html',
          ...caseStudies.map((c) => `work/${c.slug}.html`),
        ]
        try {
          for (const file of copies) {
            mkdirSync(resolve(dist(file), '..'), { recursive: true })
            copyFileSync(shell, dist(file))
          }
        } catch {
          /* dist not built (e.g. dev server) */
        }
      },
    },
  ],
})
