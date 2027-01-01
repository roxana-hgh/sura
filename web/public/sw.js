// Sura's service worker. It never stores anything: no Cache API, and every
// request goes to the network. Its only job is a clear message in place of the
// error page of the browser when a page cannot be reached.

// Small copy (180x280) of 'Sura Mascot/1798533418078.png'
const mascot =
  'data:image/webp;base64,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'

// This page is complete in itself, because nothing else can load without a
// connection. Colors: --background, --foreground, --muted-foreground and
// --primary in src/index.css
const offlinePage = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#f6f6f6" />
    <title>Sura</title>
    <style>
      :root { color-scheme: light; --bg: #f6f6f6; --text: #333333; --muted: #6b6b6b; --primary: #93153a; }
      .dark { color-scheme: dark; --bg: #161616; --text: #ededed; --muted: #a6a6a6; --primary: #b02850; }
      body { margin: 0; min-height: 100svh; display: grid; place-items: center; background: var(--bg); color: var(--text); font: 13px/1.5 system-ui, sans-serif; }
      main { padding: 24px; text-align: center; }
      img { display: block; margin: 0 auto 20px; }
      h1 { margin: 0 0 4px; font-size: 22px; line-height: 1.3; }
      p { margin: 0 0 20px; color: var(--muted); }
      button { height: 40px; padding: 0 20px; border: 0; border-radius: 999px; background: var(--primary); color: #ffffff; font: inherit; font-weight: 500; cursor: pointer; }
      button:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
    </style>
    <script>
      try {
        if (localStorage.getItem('sura-theme') === 'dark') {
          document.documentElement.classList.add('dark')
          document.querySelector('meta[name="theme-color"]').content = '#161616'
        }
      } catch {}
      addEventListener('online', () => location.reload())
    </script>
  </head>
  <body>
    <main>
      <img src="${mascot}" alt="" width="90" height="140" />
      <h1>Sura can't connect</h1>
      <p>Check your internet connection and try again.</p>
      <button type="button" onclick="location.reload()">Try again</button>
    </main>
  </body>
</html>`

// A new version takes over at once. That is safe because nothing is stored
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) =>
  event.waitUntil(self.clients.claim()),
)

self.addEventListener('fetch', (event) => {
  // Only opening a page. Files and /api requests never pass through here
  if (event.request.mode !== 'navigate') return

  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(offlinePage, {
          status: 503,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        }),
    ),
  )
})
