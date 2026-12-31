/* Service worker khusus folder petualangan/. File ini tidak mengganti sw.js milik Jelajah Ilmu.
   Ada internet: ponsel mengambil versi terbaru. Tidak ada internet: ponsel memakai versi tersimpan. */
const NAMA = "petualangan-hutan";
const INTI = ["./", "./index.html"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(NAMA)
      .then((c) => c.addAll(INTI))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    new URL(e.request.url).origin !== location.origin
  )
    return;
  e.respondWith(
    (async () => {
      const simpanan = await caches.open(NAMA);
      try {
        const batas = new Promise((_, gagal) =>
          setTimeout(() => gagal(new Error("lambat")), 5000),
        );
        const baru = await Promise.race([
          fetch(e.request, { cache: "no-cache" }),
          batas,
        ]);
        if (baru.ok) simpanan.put(e.request, baru.clone());
        return baru;
      } catch (galat) {
        const lama = await simpanan.match(e.request, { ignoreSearch: true });
        if (lama) return lama;
        if (e.request.mode === "navigate")
          return simpanan.match("./index.html");
        return Response.error();
      }
    })(),
  );
});
