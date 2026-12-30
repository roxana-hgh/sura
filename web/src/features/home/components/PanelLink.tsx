import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'

type Props = { to: string; children: string }

/** The quiet link in the corner of a Home panel, to the page behind it */
export function PanelLink({ to, children }: Props) {
  return (
    <Link
      to={to}
      className={buttonVariants({
        variant: 'ghost',
        className: '-my-2 -me-4 shrink-0 text-muted-foreground',
      })}
    >
      {children}
    </Link>
  )
}
