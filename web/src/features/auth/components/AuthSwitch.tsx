import { Link, useLocation } from 'react-router'

type Props = { text: string; label: string; to: string }

/** The line under a form that leads to the other auth page */
export function AuthSwitch({ text, label, to }: Props) {
  // Keeps the page the user first asked for (RequireAuth)
  const { state } = useLocation()

  return (
    <p className="mt-5 text-center text-sm text-muted-foreground">
      {text}{' '}
      <Link
        to={to}
        state={state}
        className="relative rounded-sm font-semibold text-accent-foreground underline-offset-4 outline-none after:absolute after:-inset-x-2 after:-inset-y-3 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {label}
      </Link>
    </p>
  )
}
