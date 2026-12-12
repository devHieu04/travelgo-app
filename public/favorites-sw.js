const prefix = "travelgo-favorites-shell-";
const stateCache = "travelgo-favorites-shell-state";
const pointer = "/favorites-offline-cache-pointer";
const manifestUrl = "/favorites-cache-manifest.json";
const routes = new Set(["/", "/places", "/favorites"]);
let preparation;

function isPublicAsset(path) {
  return path.startsWith("/_expo/static/") || path.startsWith("/assets/");
}

async function activeCache() {
  const cache = await caches.open(stateCache);
  return (await cache.match(pointer))?.text();
}

async function prepare() {
  const requestOptions = { cache: "no-store", credentials: "omit" };
  const response = await fetch(manifestUrl, requestOptions);
  if (!response.ok) throw new Error("Offline manifest unavailable");
  const { version, urls } = await response.json();
  if (typeof version !== "string" || !/^[a-f\d]{64}$/.test(version) ||
      !Array.isArray(urls) || !urls.length || !urls.every((url) =>
        typeof url === "string" && isPublicAsset(url) &&
        new URL(url, self.location.origin).origin === self.location.origin)) {
    throw new Error("Invalid offline manifest");
  }

  const name = prefix + version;
  if (await activeCache() === name && await caches.has(name)) return;
  const cache = await caches.open(name);
  try {
    await cache.addAll([...routes, ...urls].map((url) => new Request(new URL(url, self.location.origin), requestOptions)));
    await (await caches.open(stateCache)).put(pointer, new Response(name));
  } catch (error) {
    await caches.delete(name);
    throw error;
  }
  const names = await caches.keys();
  await Promise.all(names.filter((key) => key.startsWith(prefix) && key !== stateCache && key !== name)
    .map((key) => caches.delete(key)));
}

self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("message", (event) => {
  const reply = event.ports[0];
  if (event.data !== "prepare-favorites" || !reply || !event.source ||
      new URL(event.source.url).origin !== self.location.origin) return;
  preparation ??= prepare().finally(() => { preparation = undefined; });
  event.waitUntil(preparation.then(
    () => reply.postMessage({ ready: true }),
    () => reply.postMessage({ ready: false }),
  ));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  const navigation = request.mode === "navigate";
  const path = url.pathname.replace(/\/$/, "") || "/";
  if (navigation ? !routes.has(path) : !isPublicAsset(url.pathname)) return;

  async function cached() {
    const name = await activeCache();
    return name ? caches.match(navigation ? path : request, { cacheName: name }) : undefined;
  }

  if (navigation) {
    event.respondWith(fetch(request).catch(async (error) => {
      const fallback = await cached();
      if (fallback) return fallback;
      throw error;
    }));
  } else {
    event.respondWith(cached().then((response) => response ?? fetch(request)));
  }
});
