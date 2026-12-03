/* Service Worker für den 3D-Avatar (Offline-Modus der PWA)
   - Beim ersten Besuch werden 3D-Bibliothek + Figuren gespeichert.
   - Danach funktioniert alles auch ohne Internet (die Stimme kommt vom Gerät).
   Bei Änderungen an den Dateien: VERSION hochzählen, dann wird neu geladen. */
const VERSION = "avatar-v3";
const FILES = [
  "./",
  "./index.html",
  "./avatars/emma.glb",
  "./avatars/tom.glb",
  "./avatars/mia.glb",
  "./avatars/john-head.webp",
  "./avatars/john-shirt.webp",
  "https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.js",
  "https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.core.js",
  "https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/controls/OrbitControls.js",
  "https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/loaders/GLTFLoader.js",
  "https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/loaders/DRACOLoader.js",
  "https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/libs/meshopt_decoder.module.js",
  "https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/loaders/FBXLoader.js",
  "https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/libs/stats.module.js",
  "https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/environments/RoomEnvironment.js",
  "https://cdn.jsdelivr.net/npm/@met4citizen/talkinghead@1.8.2/modules/talkinghead.mjs",
  "https://cdn.jsdelivr.net/npm/@met4citizen/talkinghead@1.8.2/modules/lipsync-en.mjs",
  "https://cdn.jsdelivr.net/npm/@met4citizen/talkinghead@1.8.2/modules/dynamicbones.mjs",
  "https://cdn.jsdelivr.net/npm/@met4citizen/talkinghead@1.8.2/modules/retargeter.mjs",
  "https://cdn.jsdelivr.net/npm/@met4citizen/talkinghead@1.8.2/modules/playback-worklet.js"
];

self.addEventListener("install", e => {
  // einzeln speichern, damit eine fehlende Datei nicht alles abbricht
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Erst Cache, sonst Internet (und das Ergebnis gleich mitspeichern)
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok && (res.type === "basic" || res.type === "cors")) {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(e.request, copy));
      }
      return res;
    }))
  );
});
