// Temporary page to check the color tokens. Replaced by the app shell later.
function App() {
  return (
    <main className="mx-auto max-w-md p-8">
      <div className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">Color check</p>
        <h1 className="text-4xl font-semibold">Sura</h1>
        <div className="mt-4 flex gap-2">
          <button className="rounded-lg bg-primary px-4 py-2 text-primary-foreground">
            Primary
          </button>
          <button className="rounded-lg bg-accent px-4 py-2 text-accent-foreground">
            Accent
          </button>
          <button className="rounded-lg bg-muted px-4 py-2 text-muted-foreground">
            Muted
          </button>
        </div>
      </div>
    </main>
  )
}

export default App
