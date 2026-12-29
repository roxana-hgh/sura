import { Trans, useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'
import logoMark from '@/assets/brand/logo-mark.webp'
import sura from '@/assets/mascot/sura-reading.webp'
import suraDepth from '@/assets/mascot/sura-reading-depth.webp'
import { Mascot3D } from '@/components/common/Mascot3D'

/** Form on one side, Sura on the other. Phones get a small one in `AuthHeader`. */
export function AuthLayout() {
  const { t } = useTranslation()

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <main className="flex flex-col px-5 py-5 md:px-8">
        <div className="flex items-center gap-2 font-heading text-section font-semibold">
          <img src={logoMark} alt="" className="size-7 object-contain" />
          {t('app.name')}
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-6">
          <Outlet />
        </div>
      </main>

      <aside className="relative m-3 ms-0 hidden flex-col overflow-hidden rounded-2xl bg-hero text-hero-foreground lg:flex">
        <p className="relative z-10 max-w-xl p-8 font-heading text-title font-semibold tracking-tight text-balance xl:p-10 xl:text-display">
          {t('auth.panel.title')}
        </p>
        {/* Sura explains a phrase from the book. The tail points at the head */}
        <div className="relative z-10 mx-auto mt-auto mb-5 w-[calc(100%-4rem)] max-w-md origin-bottom rounded-2xl bg-card p-5 text-card-foreground delay-500 duration-500 ease-fluid fill-mode-both motion-safe:animate-in motion-safe:zoom-in-90 motion-safe:fade-in-0">
          <p className="font-heading text-heading font-semibold tracking-tight text-balance">
            <bdi lang="en">
              <Trans
                i18nKey="auth.panel.example"
                components={{
                  mark: (
                    <mark className="rounded-sm bg-accent px-1 whitespace-nowrap text-accent-foreground" />
                  ),
                }}
              />
            </bdi>
          </p>
          <p className="mt-2 text-sm text-pretty text-muted-foreground">
            {t('auth.panel.meaning')}
          </p>
          <span
            aria-hidden="true"
            className="absolute -bottom-2.5 left-1/2 size-6 rotate-45 rounded-[4px] bg-card"
          />
        </div>
        <div className="relative mx-auto -mb-[4vh] aspect-429/760 h-[min(54vh,62vw)] shrink-0">
          {/* Same disc and ring as the Home hero */}
          <span className="absolute start-1/2 top-1/2 aspect-square w-[155%] -translate-1/2 rounded-full bg-hero-disc rtl:translate-x-1/2" />
          <span className="absolute start-1/2 top-1/2 aspect-square w-[215%] -translate-1/2 rounded-full border border-hero-foreground/15 rtl:translate-x-1/2" />
          <Mascot3D
            image={sura}
            depth={suraDepth}
            width={429}
            height={760}
            className="size-full duration-700 ease-fluid motion-safe:animate-in motion-safe:slide-in-from-bottom-10 motion-safe:fade-in-0"
          />
        </div>
      </aside>
    </div>
  )
}
