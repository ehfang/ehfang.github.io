/* Case study metadata. The write-ups themselves live as Markdown in
   src/content/case-studies/<slug>.md (edit those like any document), with
   their figures in src/content/case-studies/images/. This file stays plain
   data so vite.config.ts can also list the case studies in the no-JS page. */

export interface CaseStudy {
  slug: string
  /** lowercase first word is a deliberate style choice */
  title: string
  /** one-sentence subtitle shown under the title */
  subtitle: string
  /** short label for the kind of work, e.g. "Product design" */
  kind: string
  role: string
  dates: string
  /** image filename in src/content/case-studies/images/ */
  cover: string
  coverAlt: string
  /** charts and diagrams are shown whole instead of cropped */
  coverFit?: 'cover' | 'contain'
}

/** In display order: most visual and design-heavy first. */
export const caseStudies: CaseStudy[] = [
  {
    slug: 'ar-hazard-recognition',
    title: 'spotting hazards in the headset',
    subtitle:
      'A Meta Quest 3 app that spots construction hazards with GPT-4o and pins a mitigation checklist in the worker’s view.',
    kind: 'Interaction design · AR prototype',
    role: 'Designer & developer',
    dates: 'Aug 2025 – Oct 2026',
    cover: 'struck-by-4-step-checked.jpg',
    coverAlt: 'A Struck-by hazard checklist with one step checked off, floating in front of a crane lifting a concrete slab',
  },
  {
    slug: 'transcoding-dashboard',
    title: 'from model output to planning tool',
    subtitle:
      'Redesigning a machine-learning dashboard so engineers can plan video encoding against a CPU budget, with an LLM that explains but never predicts.',
    kind: 'Interface redesign · Data visualization',
    role: 'Dashboard & integration lead',
    dates: 'Aug – Dec 2026',
    cover: 'dashboard-after-top.jpg',
    coverAlt: 'The redesigned dashboard: one page with numbered steps, starting with choosing a source video',
  },
  {
    slug: 'scale-worlds',
    title: 'what interviews alone would have missed',
    subtitle:
      'A formative usability evaluation of an NSF-funded VR app for learning size and scale, on a VR headset and in a room-sized CAVE.',
    kind: 'UX research · Usability evaluation',
    role: 'Qualitative researcher',
    dates: 'Aug 2023 – Jul 2025',
    cover: 'scale-worlds-cave.webp',
    coverAlt:
      'Three people in silhouette inside the CAVE, a projected grid world with blue columns, a giant insect at their feet and a huge animal towering over them',
  },
  {
    slug: 'video-game-study',
    title: 'when players and the data disagree',
    subtitle:
      'A mixed-methods lab study of what 30 minutes of gaming does (and doesn’t) do to your brain, and why players’ own sense of it didn’t match the data.',
    kind: 'UX research · Mixed methods',
    role: 'Lead researcher',
    dates: 'May 2024 – present',
    cover: 'vg_fig2_felt-believed-measured.png',
    coverAlt: 'Three panels comparing time pressure, beliefs about the game’s effect, and measured test performance',
    coverFit: 'contain',
  },
]
