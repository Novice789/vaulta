// Service worker VAULTA (PWA) — hanya cangkang aplikasi yang di-cache.
//
// Aturan keamanan yang tidak boleh dilanggar file ini:
// - TIDAK PERNAH meng-cache respons API/server actions, Supabase, cek
//   kebocoran (HIBP), data brankas/ciphertext, kode pemulihan, atau
//   permintaan non-GET / lintas-origin apa pun. Semua itu selalu jaringan
//   langsung (network-only) dan tidak disentuh cache.
// - Yang boleh di-cache hanya berkas statis cangkang: HTML, JS, CSS, ikon,
//   manifest, dan font lokal dari origin sendiri.
// - Tidak ada password, kunci, atau plaintext yang pernah lewat sini;
//   service worker hanya melihat permintaan berkas statis.
//
// Placeholder versi cache + daftar precache di bawah diisi saat build
// standalone (scripts/bangun-web-standalone.mjs) dengan versi turunan isi
// berkas + daftar cangkang hasil build, supaya setiap rilis baru memakai
// cache baru dan cache lama dibersihkan. Di Muse berkas ini tidak
// diterbitkan (batas pipeline platform; lihat client/build.mjs).

const CACHE_VERSION = "b1c9cc18cec174a5";
const CACHE_NAME = `vaulta-shell-${CACHE_VERSION}`;
const PRECACHE_URLS = ["./","./index.html","./assets/main-2htryxcd.js","./assets/main-8ywd46j6.css","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/apple-touch-icon.png"];

// Ekstensi berkas cangkang yang boleh disimpan di cache. Di luar daftar ini
// (termasuk semua endpoint API) permintaan diteruskan ke jaringan apa adanya.
const SHELL_EXTENSIONS = /\.(?:html|js|mjs|css|png|jpg|jpeg|webp|svg|ico|webmanifest|woff2?|ttf)$/i;

function isShellRequest(url) {
  if (url.origin !== self.location.origin) return false;
  // Endpoint aksi/API tidak pernah jadi cangkang, apa pun bentuk path-nya.
  if (/\/(?:actions|api)(?:\/|$)/.test(url.pathname)) return false;
  return SHELL_EXTENSIONS.test(url.pathname);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      // cache: "reload" supaya cangkang baru tidak diambil dari cache HTTP lama.
      await cache.addAll(
        PRECACHE_URLS.map((url) => new Request(url, { cache: "reload" })),
      );
      // Sengaja TIDAK skipWaiting otomatis: versi baru menunggu sampai
      // pengguna menekan "Muat ulang" di pemberitahuan aplikasi, supaya
      // brankas yang sedang terbuka tidak berganti versi di tengah jalan.
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith("vaulta-shell-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "VAULTA_SKIP_WAITING") {
    void self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  // Non-GET (semua aksi brankas, sinkron, pemulihan) tidak pernah di-cache
  // dan tidak pernah dijawab dari cache.
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Navigasi halaman: jaringan dulu supaya versi terbaru selalu menang;
  // offline baru jatuh ke cangkang tersimpan. Aplikasi sendiri yang
  // menampilkan keadaan offline jujur (cache ciphertext lokal / pesan
  // server tidak terjangkau) — service worker tidak pura-pura sinkron.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch {
          const cache = await caches.open(CACHE_NAME);
          const shell =
            (await cache.match("./index.html")) ?? (await cache.match("./"));
          if (shell) return shell;
          throw new Error("VAULTA offline dan cangkang belum tersimpan.");
        }
      })(),
    );
    return;
  }

  // Selain cangkang statis origin sendiri: jaringan langsung, tanpa cache.
  // Ini mencakup server actions Muse, Supabase (lintas-origin), dan HIBP.
  if (!isShellRequest(url)) return;

  // Berkas cangkang: cache dulu (nama berkas hasil build ber-hash, jadi
  // isinya tidak pernah berubah), sambil menyegarkan di latar belakang.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request, { ignoreSearch: true });
      const network = fetch(request)
        .then(async (response) => {
          if (response.ok && response.type === "basic") {
            await cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => null);
      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      const response = await network;
      if (response) return response;
      throw new Error("Berkas cangkang VAULTA tidak terjangkau saat offline.");
    })(),
  );
});
