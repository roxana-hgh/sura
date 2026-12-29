import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

// Temporary page to check the color tokens. Replaced by the app shell later.
function App() {
  const { t } = useTranslation()

  return (
    <main className="mx-auto max-w-md p-8">
      <div className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">{t('colorCheck.title')}</p>
        <h1 className="font-heading text-4xl font-semibold">{t('app.name')}</h1>
        <div className="mt-4 flex gap-2">
          <Button>{t('colorCheck.primary')}</Button>
          <Button variant="secondary">{t('colorCheck.secondary')}</Button>
          <Button variant="outline">{t('colorCheck.outline')}</Button>
          <Button variant="ghost">{t('colorCheck.ghost')}</Button>
        </div>
      </div>
    </main>
  )
}

export default App
