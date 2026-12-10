/* Guarda la app en la tablet para que abra rápido y funcione sin internet.
   Cada vez que cambies algo, subí el número de versión para que se actualice. */
const VERSION = "para-vicky-37";
const CORE = ["./", "index.html", "styles.css", "app.js", "arcade.js", "data.js", "satin.webp", "fondo.webp", "cara.webp", "audios/a1-primer-audio-valen.mp3", "audios/a2-primer-audio-vicky.mp3", "audios/a3-1-dic.mp3", "audios/a4-novios.mp3", "audios/a5-italia.mp3", "audios/a6-sanvalentin.mp3", "audios/a7-candonga.mp3", "audios/a8-nochebuena.mp3", "stickers/bicho.webp", "stickers/primer-sticker.webp", "stickers/pato.webp", "stickers/perrito.webp", "stickers/beso-frente.webp", "stickers/corazon-bailando.webp", "stickers/gatito-chanchito.webp", "stickers/corazon-rosa.webp", "cara-feliz.webp", "cara-asco.webp", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "fotos/.gitkeep", "fotos/a01.webp", "fotos/a02.webp", "fotos/a03.webp", "fotos/a04.webp", "fotos/a05.webp", "fotos/a06.webp", "fotos/a07.webp", "fotos/a08.webp", "fotos/a09.webp", "fotos/a10.webp", "fotos/a11.webp", "fotos/a12.webp", "fotos/a13.webp", "fotos/a14.webp", "fotos/a15.webp", "fotos/a17.webp", "fotos/a18.webp", "fotos/a19.webp", "fotos/a20.webp", "fotos/a22.webp", "fotos/a24.webp", "fotos/a26.webp", "fotos/a27.webp", "fotos/a28.webp", "fotos/a29.webp", "fotos/a30.webp", "fotos/a31.webp", "fotos/a33.webp", "fotos/a34.webp", "fotos/a36.webp", "fotos/a38.webp", "fotos/a39.webp", "fotos/a40.webp", "fotos/a41.webp", "fotos/a42.webp", "fotos/a43.webp", "fotos/a44.webp", "fotos/a46.webp", "fotos/a47.webp", "fotos/a48.webp", "fotos/a49.webp", "fotos/a51.webp", "fotos/a52.webp", "fotos/a53.webp", "fotos/a54.webp", "fotos/a55.webp", "fotos/a63.webp", "fotos/f05.webp", "fotos/f14.webp", "fotos/f15.webp", "fotos/f17.webp", "fotos/f38.webp", "fotos/f39.webp", "fotos/f41.webp", "fotos/f42.webp", "fotos/f44.webp", "fotos/f47.webp", "fotos/f51.webp", "fotos/f53.webp", "fotos/f55.webp", "fotos/f63.webp", "videos/v56.webp", "videos/v57.webp", "videos/v59.webp", "videos/v60.webp"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // los videos los maneja el navegador directo (con pedidos por partes); no pasan por la caché
  if (/\.mp4$/.test(url.pathname) || req.headers.has("range")) return;
  // la app, data.js y las fotos grandes del álbum: primero internet (para que se vean tus cambios), si no hay, lo guardado
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then(r => r || caches.match("index.html"))));
    return;
  }
  // fotos de Bunny y tipografías: lo guardado primero, así se ven sin internet
  if (/b-cdn\.net|fonts\.(googleapis|gstatic)\.com/.test(url.host)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })));
  }
});
