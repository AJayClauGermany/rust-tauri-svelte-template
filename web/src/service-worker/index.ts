declare const self: ServiceWorkerGlobalScope;
// `scripts/service-worker.ts` writes these into the file: all files of the app, and a hash of them.
declare const FILES: readonly string[];
declare const VERSION: string;

// Each build gets its own cache. A new version takes over once every window of the old one closes.
const CACHE = `app-${VERSION}`;
const SHELL = "/";
const files = new Set(FILES);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([SHELL, ...FILES])));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const outdated = (await caches.keys()).filter((key) => key !== CACHE);
      await Promise.all(outdated.map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }
  // Every page is the same shell, so all of them open offline.
  if (request.mode === "navigate") {
    event.respondWith(fromCache(SHELL, request));
  } else if (files.has(url.pathname)) {
    event.respondWith(fromCache(url.pathname, request));
  }
});

async function fromCache(path: string, request: Request) {
  const cache = await caches.open(CACHE);
  return (await cache.match(path)) ?? fetch(request);
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const [window] = await self.clients.matchAll({ type: "window" });
      await (window ? window.focus() : self.clients.openWindow(SHELL));
    })(),
  );
});
