# STACK — BEM UNDIP 2026 (`bem-undip-2026`)

Dokumen ini dibuat dari kode yang ada di repo. Hal yang tidak bisa dipastikan ditulis "belum jelas".

## Framework & library

| Bagian | Paket | Versi (package.json) |
|---|---|---|
| Framework | `next` (App Router) | `^15.0.0` |
| UI | `react`, `react-dom` | `^19.0.0` |
| Styling | `tailwindcss` + `postcss` + `autoprefixer` | `^3.4.17` (Tailwind v3, config di `tailwind.config.ts`) |
| Animasi | `gsap`, `@gsap/react` | `^3.15.0`, `^2.1.2` |
| Animasi | `motion` | `^14.0.0` |
| Ikon | `lucide-react` | `^0.468.0` (di-optimize via `experimental.optimizePackageImports`) |
| Bahasa | `typescript` (strict) | `^5.7.2` |
| Lint | `eslint` + `eslint-config-next` | `^8.57.1`, `^15.0.0` (`next/core-web-vitals`, `next/typescript`) |

Alias import: `@/*` → root repo (`tsconfig.json`).
Tema Tailwind: warna kustom (`cream`, `orange`, `brown`, `accent`, dst.) dan shadow `card`, `card-hover`, `float`. Detail desain: lihat `DESIGN.md`.

## Database

- **Neon Postgres** lewat `@neondatabase/serverless` (`^1.1.0`). Client tunggal di `lib/db.ts` (`neon(process.env.DATABASE_URL)`), dipakai sebagai tagged template (`` client`SELECT ...` ``).
- Skema/DDL: `lib/data/ddl.ts` (`SCHEMA_STATEMENTS`), definisi tabel di `lib/data/tables.ts`, `schema.ts`, `statistik-tables.ts`, `types.ts`, `validate.ts`.
- **Migrasi**: `scripts/migrate.mjs` menjalankan `SCHEMA_STATEMENTS` berurutan ke database di `DATABASE_URL`. Tidak ada tool migrasi versi (bukan Prisma/Drizzle); statement dijalankan ulang tiap kali.
- Sebagian tabel juga dibuat lazy lewat `ensure...Table()` saat runtime (contoh `ensureAdminsTable()` di `lib/admins.ts`, `ensureBidangTable()` di `lib/bidang.ts`). Dua jalur pengelolaan skema ini hidup berdampingan.
- Tabel `admins` (email, role, bidang_id) dipakai sebagai allowlist admin.

## Auth

- **Login klien**: Firebase Auth (paket `firebase` `^12.15.0`), init di `lib/firebase/client.ts`, dipakai `app/login/page.tsx` dan `components/dashboard/Sidebar.tsx`.
- **Sesi server**: `firebase-admin` (`13.10.0`, di `serverExternalPackages`), init di `lib/firebase/admin.ts`. Cookie bernama `session` dibuat/ditukar di `app/api/auth/session/route.ts` dan diverifikasi dengan `verifySessionCookie()`.
- **Otorisasi** (`lib/auth.ts` + `lib/admins.ts`): email dari cookie dicek ke tabel `admins`. Peran: `admin`, `master`, `bidang` (bidang punya `bidangId`).
  - `requireSession()` — semua admin terdaftar.
  - `requireMasterSession()` — hanya `master`.
  - `requireStaffSession()` — semua kecuali `bidang`.
- **`middleware.ts`**: hanya pre-filter ringan di edge (matcher `/dashboard/:path*` dan `/login`). Cek cookie `session` berstruktur JWT 3 bagian dan belum kedaluwarsa; jika tidak → redirect ke `/login?next=...` dan hapus cookie. Jika sudah login membuka `/login` → redirect ke `/dashboard`. **Tidak memeriksa peran**; verifikasi sesungguhnya ada di `app/dashboard/layout.tsx` dan route API.
- `jose` hanya dipakai `lib/session.js` yang ditandai `@deprecated` (JWT HS256 lama dengan `SECRET_KEY`). Jangan dipakai untuk kode baru.

## Media

- Upload gambar: `app/api/upload/route.ts` → API Cloudinary (butuh login, maks 5 MB, png/jpeg/webp/gif).
- `next/image` mengizinkan host: `images.unsplash.com`, `res.cloudinary.com`, `*.cloudinary.com`, `firebasestorage.googleapis.com`, `*.firebasestorage.app`. Format avif/webp.
- Catatan optimasi aset: `docs/image-optimization.md`; ilustrasi hero: `docs/hero-illustrations.md`.

## Struktur folder

```
app/              Route App Router
  page.tsx          Landing
  agenda/ bidang/ layanan/ publikasi/   Halaman publik (+ [id]/ detail)
  login/            Halaman login
  dashboard/        Admin: agenda, kabinet, layanan, media-sosial,
                    program-unggulan, publikasi, statistik, master/[slug]
  api/              auth/session, bidang, data/[slug](/[id], /options), upload
components/       Komponen UI publik; components/dashboard/ untuk admin
lib/              Logika server/data: db, auth, admins, firebase/, data/ (skema),
                  helper *-public.ts, search, format-date, url
scripts/          Skrip Node (.mjs) untuk DB/admin; dummy-data/; ui-bidang-test/
docs/             Catatan hero illustration & optimasi gambar
public/ assets/   Aset statis
DESIGN.md         Sistem desain UI
middleware.ts     Pre-filter sesi (lihat Auth)
```

`.claude/`, `.opencode/`, `.impeccable/` berisi konfigurasi/skill tooling agent; bukan bagian aplikasi.

## npm scripts

| Script | Perintah | Fungsi |
|---|---|---|
| `dev` | `next dev --turbo` | Dev server (Turbopack) |
| `dev:webpack` | `next dev` | Dev server tanpa Turbopack |
| `dev:clean` | hapus `.next` lalu `next dev --turbo` | Dev server dari build bersih (PowerShell) |
| `build` | `next build` | Build produksi |
| `start` | `next start` | Jalankan hasil build |
| `lint` | `eslint .` | Lint |
| `db:migrate` | `node --env-file=.env scripts/migrate.mjs` | Jalankan `SCHEMA_STATEMENTS` ke Neon. **Mengubah DB sungguhan.** |
| `create-master-admin` | `node --env-file=.env scripts/create-master-admin.mjs` | Buat/atur akun master di Firebase Auth. **Mengubah layanan sungguhan.** |
| `create-bidang-admins` | `node --env-file=.env scripts/create-bidang-admins.mjs` | Buat akun admin per bidang/biro di Firebase + DB. **Mengubah layanan sungguhan.** |
| `dummy:seed` | `node --env-file=.env scripts/dummy-data/seed.mjs` | Isi data dummy, mencatat manifest. **Menulis ke DB.** |
| `dummy:clear` | `node --env-file=.env scripts/dummy-data/clear.mjs` | Hapus data dummy sesuai manifest (cocok id + judul). **Menghapus dari DB.** |

**`fungsionaris:import` tidak ada** di `package.json` maupun folder `scripts/` pada branch ini. Belum jelas apakah script itu ada di branch lain atau belum dibuat.

Tidak ada script `test` / `typecheck`. Folder `scripts/ui-bidang-test/` berisi harness tes UI manual (`run.cjs`); belum jelas cara pakainya karena tidak ada npm script.

## Environment variable (hanya nama)

Diambil dari `process.env.*` di kode. Nilai tidak dibaca/disalin. Script `db:*`/`create-*`/`dummy:*` membaca `.env` lewat `--env-file=.env`.

| Nama | Dipakai untuk |
|---|---|
| `DATABASE_URL` | Koneksi Neon (`lib/db.ts`, scripts) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase client |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase client |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase client |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase client |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase client |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase client |
| `FIREBASE_PROJECT_ID` | firebase-admin (server, scripts) |
| `FIREBASE_CLIENT_EMAIL` | firebase-admin (server, scripts) |
| `FIREBASE_PRIVATE_KEY` | firebase-admin (server, scripts) |
| `CLOUDINARY_CLOUD_NAME` | Upload gambar |
| `CLOUDINARY_API_KEY` | Upload gambar |
| `CLOUDINARY_API_SECRET` | Upload gambar |
| `NEXT_DIST_DIR` | Opsional, ganti folder output Next (default `.next`) |
| `SECRET_KEY` | Hanya `lib/session.js` (deprecated) |

Belum jelas: tidak ada `.env.example` di repo; file `.env`/`env2` tidak dibaca.

## Hal yang belum jelas

- Script `fungsionaris:import` (lihat di atas).
- Cara pakai `scripts/ui-bidang-test/`.
- Mekanisme deploy/hosting (tidak ada konfigurasi deploy di repo).
- Belum ada `README.md` di root.
