import sura from '@/assets/mascot/sura-reading.webp'

type Props = { title: string; description: string }

/** Title of an auth page. Below `lg` a small Sura stands next to it. */
export function AuthHeader({ title, description }: Props) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 lg:mb-7">
      <div className="min-w-0">
        <h1 className="font-heading text-title max-md:text-2xl font-semibold tracking-tight text-balance">
          {title}
        </h1>
        <p className="mt-2 text-sm text-pretty text-muted-foreground">
          {description}
        </p>
      </div>
      <img
        src={sura}
        alt=""
        width={429}
        height={760}
        className="h-28 w-auto shrink-0 lg:hidden"
      />
    </div>
  )
}
