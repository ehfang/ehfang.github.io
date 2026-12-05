// .js extension: this module is also imported by vite.config.ts, whose tsconfig
// uses nodenext resolution (TypeScript maps it back to publications.ts)
import { publications } from './publications.js'

/** the line that opens the About section */
export const aboutGreeting = "Hi, I'm Emily."

/* `**bold**` and `[label](https://…)` are rendered by RichText (and
   stripped to plain text for crawlers by vite.config.ts). The first
   paragraph is also the schema.org description, so it should stand alone. */
export const aboutParagraphs: string[] = [
  "I'm a third-year Ph.D. student in Human Factors in the [Edward P. Fitts Department of Industrial and Systems Engineering](https://ise.ncsu.edu/) at [North Carolina State University](https://www.ncsu.edu/), advised by [Dr. Karen B. Chen](https://ise.ncsu.edu/people/kbchen2/) in the [Virtual and Augmented Reality Lab](https://vr.ise.ncsu.edu/). My research looks at how AR and VR can support learning, information processing, and workplace safety. I build XR prototypes in Unity and evaluate them with mixed methods: think-aloud studies, interviews, workload measures, and cognitive tests. My work has been published in [Human Factors](https://journals.sagepub.com/home/hfs), the [HFES Annual Meeting](https://www.hfes.org/), and [ASEE](https://www.asee.org/). I also earned my B.S. in Industrial Engineering at NC State.",
]

// counted from the publications list rather than hand-maintained, so adding a
// paper can't leave this stat stale (it has twice already). Entries carrying a
// status are under review or in preparation and are not published yet, so they
// are excluded rather than inflating the figure.
export const stats = [
  {
    number: String(publications.filter((p) => !p.status).length),
    label: 'Publications',
  },
  { number: '4+', label: 'Years Research' },
  { number: '3.94', label: 'GPA' },
]

export const education = [
  {
    degree: 'Ph.D. in Industrial Engineering',
    school: 'North Carolina State University',
    dates: '2024 – Present',
    focus: 'Human Factors & HCI',
  },
  {
    degree: 'B.S. in Industrial Engineering',
    school: 'North Carolina State University',
    dates: '2019 – 2024',
    focus: 'Minor: Supply Chain Management',
  },
] as const
