import { Skeleton } from '@/components/ui/skeleton'

/**
 * The place of a search field, filter chips and cards. Appears only when
 * loading is slow, so a fast answer does not flicker.
 */
export function LibrarySkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="mt-3 animate-in delay-300 duration-300 fill-mode-both fade-in-0 md:mt-5"
    >
      <span className="sr-only">{label}</span>
      <Skeleton className="h-10 rounded-full md:h-11" />
      <Skeleton className="mt-3 h-8 w-3/4 rounded-full md:h-9" />
      <div className="mt-4 grid gap-3.5 md:mt-6 @xl:grid-cols-2 @4xl:grid-cols-3">
        {[1, 2, 3].map((key) => (
          <Skeleton key={key} className="h-48 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}
