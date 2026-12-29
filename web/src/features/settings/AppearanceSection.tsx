import { Check, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTheme } from '@/lib/theme'

const themes = [
  { id: 'light', icon: Sun },
  { id: 'dark', icon: Moon },
] as const

// A tiny page. The theme class on the wrapper gives it that theme's real colors.
function ThemePreview({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <span aria-hidden="true" className={theme}>
      <span className="flex h-24 gap-2 rounded-xl border bg-background p-2">
        <span className="w-1/4 rounded-md border bg-card" />
        <span className="flex flex-1 flex-col gap-1.5">
          <span className="h-8 rounded-md bg-hero" />
          <span className="flex flex-1 flex-col justify-center gap-1.5 rounded-md border bg-card px-2">
            <span className="h-1 w-3/4 rounded-full bg-foreground" />
            <span className="h-1 w-1/2 rounded-full bg-muted-foreground" />
          </span>
        </span>
      </span>
    </span>
  )
}

export function AppearanceSection() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()

  return (
    <section
      aria-labelledby="appearance-title"
      className="grid gap-3.5 @3xl:grid-cols-[15rem_1fr] @3xl:gap-8"
    >
      <div>
        <h2
          id="appearance-title"
          className="font-heading text-section font-semibold tracking-tight"
        >
          {t('settings.appearance.title')}
        </h2>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          {t('settings.appearance.description')}
        </p>
      </div>

      <div
        role="radiogroup"
        aria-labelledby="appearance-title"
        className="grid grid-cols-2 gap-3.5 rounded-2xl bg-card p-4.5 @xl:grid-cols-[repeat(2,14rem)]"
      >
        {themes.map(({ id, icon: Icon }) => (
          <label
            key={id}
            className="group/theme cursor-pointer rounded-2xl border p-2 select-none hover:bg-muted/50 has-checked:border-primary has-checked:ring-1 has-checked:ring-primary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name="theme"
              value={id}
              checked={theme === id}
              onChange={() => setTheme(id)}
              className="sr-only"
            />
            <ThemePreview theme={id} />
            <span className="flex h-9 items-center gap-2 px-1.5 pt-1 text-sm font-medium">
              <Icon
                aria-hidden="true"
                className="size-4 text-muted-foreground"
              />
              {t(`settings.appearance.${id}`)}
              <span
                aria-hidden="true"
                className="ms-auto hidden size-4.5 place-items-center rounded-full bg-primary text-primary-foreground group-has-checked/theme:grid"
              >
                <Check className="size-3" />
              </span>
            </span>
          </label>
        ))}
      </div>
    </section>
  )
}
