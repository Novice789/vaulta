# VAULTA — Brankas Pribadi Terenkripsi (PWA)

Situs statis VAULTA untuk GitHub Pages: **https://novice789.github.io/vaulta/**

Buka alamat itu di Chrome Android, lalu **Pasang VAULTA** / menu ⋮ →
**Pasang aplikasi** supaya ikonnya ada di layar utama dan terbuka layar
penuh seperti aplikasi biasa. Cangkang aplikasinya tersimpan di perangkat
(service worker hanya meng-cache berkas cangkang), jadi tetap terbuka
saat offline.

## Cara kerjanya

- **Mode lokal di perangkat ini**: brankas dibuat, dibuka, dan diedit
  sepenuhnya di perangkat (ciphertext persisten di IndexedDB browser).
  Tidak ada server brankas yang dihubungi dan tidak ada endpoint
  `./actions` di hosting statis ini.
- **Zero-knowledge**: isi brankas dienkripsi AES-GCM-256 di perangkat,
  kunci diturunkan dari password utama (PBKDF2-HMAC-SHA256 600.000
  iterasi). Halaman publik ini hanya menampilkan layar kunci; yang
  tersimpan di mana pun hanya ciphertext.
- **Sinkron antar-perangkat** lewat panel Sinkron Supabase di Pengaturan
  (nebeng slot Supabase APEX NEXUS, tabel khusus `vaulta_*`, RLS
  hanya-pemilik): yang dikirim/diambil hanya ciphertext, password utama
  tidak pernah meninggalkan perangkat.
- **Pemulihan lupa password** di mode lokal: pertanyaan keamanan lokal
  (jawaban + alamat Gmail terdaftar diketik persis). Kode verifikasi
  Gmail nonaktif di mode lokal karena butuh server pengirim email —
  tidak ada kode yang dikirim dari situs ini.
- Keamanan lain: password utama minimal 12 karakter, PIN minimal 6
  angka, kunci otomatis 1 menit, terkunci saat aplikasi disembunyikan,
  clipboard dibersihkan 10 detik, tindakan sensitif wajib password utama
  ulang.

Data lokal hilang bila data situs dihapus dari browser, jadi sinkronkan
ke Supabase dan/atau unduh cadangan terenkripsi dari Pengaturan secara
berkala. **Jangan pernah menaruh data brankas, password, atau kredensial
di repo ini** — isinya hanya berkas aplikasi.

## Isi repo

```
index.html                  halaman VAULTA (path semua relatif, subpath aman)
assets/                     bundle JS/CSS hasil build standalone
manifest.webmanifest        manifest PWA (standalone, ikon 192/512/maskable)
sw.js                       service worker cangkang saja (API/data network-only)
icons/icon.svg              logo V VAULTA (vektor)
icons/*.png.b64             ikon PNG sebagai base64 teks; workflow
                            mendekodenya jadi PNG persis saat deploy
.github/workflows/pages.yml deploy otomatis ke GitHub Pages tiap push main
```

Ikon PNG disimpan sebagai `.b64` karena jalur push yang dipakai hanya
mengirim berkas teks UTF-8; byte PNG hasil dekode di workflow persis sama
dengan ikon aslinya.

## Deploy

Push ke `main` menjalankan workflow **Deploy VAULTA ke GitHub Pages**.
Bila Pages belum pernah dinyalakan dan workflow gagal di langkah
Konfigurasi GitHub Pages, nyalakan sekali di repo ini:
**Settings → Pages → Build and deployment → Source: GitHub Actions**,
lalu jalankan ulang workflow-nya (tab Actions → workflow → Re-run, atau
push berikutnya). Setelah itu deploy berjalan otomatis selamanya.

Berkas situs ini adalah hasil `scripts/bangun-web-standalone.mjs` dari
kode sumber VAULTA (ZIP kode sumber bisa diunduh dari dalam aplikasi,
di layar kunci/Pengaturan). Untuk memperbarui: build ulang standalone,
salin hasil `dist/` ke repo ini (ikon PNG di-base64-kan), lalu push.

Deploy: GitHub Actions (Source: GitHub Actions).

## Pemaksimalan 2026-12-18

- Kit bencana + checklist kesiapan di Pengaturan (alamat resmi, langkah
  pulih dari perangkat baru, yang wajib disimpan di luar HP).
- Kit pemulihan berkode sekali tampil, bekerja tanpa server.
- Cadangan otomatis Google Drive (hanya cadangan terenkripsi, scope
  drive.file, folder VAULTA Cadangan, retensi maksimal 3 berkas unik
  bertanggal-jam, verifikasi sebelum hapus yang lama). Butuh Google
  OAuth Client ID milik pengguna; panduan di dalam aplikasi.
- Tag + pencarian operator, pratinjau duplikat impor (Bitwarden/
  LastPass/KeePass/1Password/browser), skor kesehatan, generator PIN,
  progres+batal lampiran, panel kuota dengan peringatan 80/90%.

## Mesin Chatbot + pemaksimalan menuju 98/99 (2026-12-18)

- Mesin ke-21 Chatbot panduan VAULTA: lokal penuh dan offline, BM25 hibrida
  + stemming Indonesia + trigram atas basis pengetahuan panduan semua mesin,
  jawaban bersumber dan mengaku tidak tahu, saran pertanyaan, tombol aksi ke
  fitur terkait, suara masuk/keluar Web Speech, riwayat terenkripsi kunci
  brankas. Isi brankas/password tidak pernah dibaca atau dikirim chatbot.
  Adapter AI eksternal opsional bawaan mati dengan API key milik pengguna.
- Pindai QR TOTP, daftar kata passphrase diperbesar, target sentuh 44px dan
  fokus terlihat, harness uji scripts/uji-vaulta.ts.
- Persentase jujur rata-rata 21 mesin ±95,2%, belum 98/99: sisa terkunci
  bukti HP asli, Client ID Drive, audit independen, dan zod/ws terhalang SDK.
