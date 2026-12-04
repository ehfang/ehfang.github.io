import { cn } from '../../lib/cn'

/* Brand marks, each on a 24-unit square, all drawn in outline at about the
   same stroke weight, to match the site's hairline look rather than sit on
   it as solid badges. GitHub's and LinkedIn's outlines are Lucide's (ISC
   licence). */
const ICONS = {
  github: (
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </g>
  ),
  linkedin: (
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </g>
  ),
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2.1">
      <rect x="2.2" y="2.2" width="19.6" height="19.6" rx="5.6" />
      <circle cx="12" cy="12" r="4.6" />
      <circle cx="17.6" cy="6.4" r="0.35" fill="currentColor" strokeWidth="1.6" />
    </g>
  ),
}

interface IconLinkProps {
  icon: keyof typeof ICONS
  href: string
  /** what the link is, for screen readers and the hover tooltip */
  label: string
  className?: string
  /** for the drawing itself, e.g. its size where 20px doesn't suit */
  iconClassName?: string
}

/*
 * A small icon link to an outside profile. Paper-white at rest; on hover or
 * keyboard focus it takes the in-text links' hover gold and glow. The icon
 * is 20px but the link around it is a 44px target, so it's easy to tap;
 * place it with that padding in mind (`-m-3` lines the icon itself up with
 * its neighbours' edges).
 */
export function IconLink({ icon, href, label, className, iconClassName }: IconLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${label} (opens in a new tab)`}
      title={label}
      className={cn(
        'inline-flex size-11 items-center justify-center rounded-full text-paper transition-[color,filter] duration-500 ease-editorial hover:text-link-hover hover:[filter:var(--glow-link-icon)] focus-visible:text-link-hover focus-visible:[filter:var(--glow-link-icon)] focus-visible:outline-none',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden className={cn('size-5', iconClassName)}>
        {ICONS[icon]}
      </svg>
    </a>
  )
}
