import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import sura from '@/assets/mascot/sura-wave.webp'
import suraDepth from '@/assets/mascot/sura-wave-depth.webp'
import { Mascot3D } from '@/components/common/Mascot3D'
import { buttonVariants } from '@/components/ui/button'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { cn } from '@/lib/utils'
import { dueItems } from '@/mocks/home'

type Props = { className?: string }

// Its own container: sizes follow the hero's width, not the page's
export function HomeHero({ className }: Props) {
  const { t } = useTranslation()
  const { name } = useCurrentUser()

  return (
    <section
      aria-labelledby="home-hero-title"
      className={cn('@container min-w-0', className)}
    >
      <div className="relative flex h-full min-h-44 items-center rounded-2xl bg-hero text-hero-foreground @xl:min-h-52">
        {/* Disc and ring spread from Sura like a voice; clipped to the panel */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
          <div className="absolute end-16 bottom-17 @xl:end-28 @xl:bottom-23">
            <span className="absolute start-1/2 top-1/2 size-36 -translate-1/2 rounded-full bg-hero-disc rtl:translate-x-1/2 @xl:size-50" />
            <span className="absolute start-1/2 top-1/2 size-50 -translate-1/2 rounded-full border border-hero-foreground/15 rtl:translate-x-1/2 @xl:size-70" />
          </div>
        </div>

        <div className="relative min-w-0 flex-1 py-5 ps-5 @xl:ps-7">
          <h1
            id="home-hero-title"
            className="font-heading text-heading font-semibold tracking-tight text-balance @xl:text-2xl"
          >
            <span className="mb-1 block font-sans text-sm font-medium tracking-normal text-hero-foreground/80">
              {t('home.hero.greeting', { name })}
            </span>
            {t('home.hero.title')}
          </h1>
          <p className="mt-1.5 text-sm text-pretty text-hero-foreground/80">
            {t('home.hero.subtitle')}
          </p>
          <Link
            to="/review"
            className={cn(
              buttonVariants(),
              'relative mt-3.5 h-8 bg-card dark:bg-hero-foreground dark:text-background dark:hover:bg-hero-foreground/90 px-3.5 text-xs after:absolute after:-inset-1.5 text-foreground hover:bg-accent focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-hero-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-hero',
            )}
          >
            {t('home.hero.review', { count: dueItems.length })}
          </Link>
        </div>

        {/* Clips the legs at the bottom edge, while the head rises above the
            panel */}
        <div className="pointer-events-none relative w-32 shrink-0 self-stretch @xl:w-56">
          <div className="absolute start-1/2 bottom-0 h-42 -translate-x-1/2 overflow-hidden rtl:translate-x-1/2 @xl:h-59">
            <Mascot3D
              image={sura}
              depth={suraDepth}
              width={512}
              height={768}
              className="aspect-2/3 h-48 duration-700 ease-fluid motion-safe:animate-in motion-safe:slide-in-from-bottom-10 motion-safe:fade-in-0 @xl:h-68"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
