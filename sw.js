
const PREFIX = "flappy-pork:";
const CACHE = PREFIX + "37335d5d81b8";
const FILES = ["./","assets/funked-up-9-FL7OI6.mp3","assets/grandstander-latin-ext-wght-normal-CbHBOYCY.woff2","assets/grandstander-latin-wght-normal-CQwu0ja0.woff2","assets/grandstander-vietnamese-wght-normal-B5nfZGX5.woff2","assets/index-3KGbCtMH.css","assets/index-C2uiATsE.js","assets/shrikhand-gujarati-400-normal-CTxA0mt4.woff2","assets/shrikhand-gujarati-400-normal-yYiOcJ74.woff","assets/shrikhand-latin-400-normal-CDpcAN0A.woff","assets/shrikhand-latin-400-normal-PjOFgsiX.woff2","assets/shrikhand-latin-ext-400-normal-7QjthHjq.woff2","assets/shrikhand-latin-ext-400-normal-XWw2aAd9.woff","icon-180.png","icon-192.png","icon-512.png","icon.svg","index.html","manifest.webmanifest"];
self.addEventListener("install", (event) => {
  const requests = FILES.map((file) => new Request(file, { cache: "reload" }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Some servers answer "Vary: Origin", and scripts ask with an origin the stored request did not have.
    const kept = await cache.match(event.request, { ignoreSearch: true, ignoreVary: true });
    if (!kept) return fetch(event.request);
    // Safari plays sounds only if it gets the piece it asks for.
    const range = /^bytes=(\d+)-(\d*)$/.exec(event.request.headers.get("range") ?? "");
    if (!range) return kept;
    const whole = await kept.blob();
    const start = Number(range[1]);
    const end = Math.min(range[2] ? Number(range[2]) : Infinity, whole.size - 1);
    if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + whole.size } });
    return new Response(whole.slice(start, end + 1), {
      status: 206,
      headers: {
        "Accept-Ranges": "bytes",
        "Content-Length": String(end + 1 - start),
        "Content-Range": "bytes " + start + "-" + end + "/" + whole.size,
        "Content-Type": kept.headers.get("content-type") ?? "application/octet-stream",
      },
    });
  })());
});
