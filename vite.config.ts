import { readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function listDistFiles(dir: string, base = dir): string[] {
  const files: string[] = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      files.push(...listDistFiles(full, base))
      continue
    }
    files.push(`./${relative(base, full).replaceAll('\\', '/')}`)
  }
  return files
}

function offlineServiceWorker(): Plugin {
  return {
    name: 'offline-service-worker',
    apply: 'build',
    closeBundle() {
      const dist = join(process.cwd(), 'dist')
      const precache = listDistFiles(dist).filter((file) => file !== './sw.js')
      const cacheName = `pancha-patchi-${Date.now()}`
      const source = `const CACHE_NAME = ${JSON.stringify(cacheName)};
const PRECACHE = ${JSON.stringify(precache, null, 2)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const matchOpts = { ignoreVary: true };

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = (await cache.match(request, matchOpts)) || (await cache.match(url.pathname, matchOpts));
      const isDocument = request.mode === "navigate" || request.destination === "document";

      if (cached && !isDocument) return cached;

      try {
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      } catch (error) {
        if (cached) return cached;
        if (isDocument) {
          const fallback = (await cache.match("./index.html", matchOpts)) || (await cache.match("./", matchOpts));
          if (fallback) return fallback;
        }
        throw error;
      }
    }),
  );
});
`
      writeFileSync(join(dist, 'sw.js'), source)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), offlineServiceWorker()],
  // Relative asset URLs so the Android WebView can load the bundled dist/.
  base: './',
  server: {
    port: 5173,
  },
})
