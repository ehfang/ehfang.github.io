import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'

interface PillProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode
  variant?: 'solid' | 'outline'
  /** internal route — rendered as a router Link */
  to?: string
}

const base =
  'inline-flex h-11 items-center gap-2.5 rounded-full px-6 font-mono text-xs font-medium uppercase tracking-[0.18em] transition-colors duration-500 ease-editorial'

const variants = {
  // dark-on-light text looks thinner than light-on-dark, so a touch heavier
  solid: 'bg-paper font-semibold text-ink hover:bg-mist',
  // a firmer outline than the page's hairlines, so it reads on the water
  outline: 'border-[1.5px] border-paper/45 text-paper hover:border-paper',
}

/** The only rounded shape in the system: a full pill. */
export function Pill({
  children,
  variant = 'outline',
  to,
  className,
  ...rest
}: PillProps) {
  const classes = cn(base, variants[variant], className)
  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    )
  }
  return (
    <a className={classes} {...rest}>
      {children}
    </a>
  )
}
