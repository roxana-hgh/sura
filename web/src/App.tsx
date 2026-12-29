import { Button } from '@/components/ui/button'

// Temporary page to check the color tokens. Replaced by the app shell later.
function App() {
  return (
    <main className="mx-auto max-w-md p-8">
      <div className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">Color check</p>
        <h1 className="font-heading text-4xl font-semibold">Sura</h1>
        <div className="mt-4 flex gap-2">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
      </div>
    </main>
  )
}

export default App
