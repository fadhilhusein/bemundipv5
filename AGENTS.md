# AGENTS.md — Aturan untuk agent AI

Proyek: website BEM UNDIP 2026 (Next.js 15 App Router + Tailwind v3 + Neon + Firebase). Detail stack, struktur folder, scripts, env var: **lihat [STACK.md](STACK.md)**. UI/desain: **lihat [DESIGN.md](DESIGN.md)**.

## Cek sebelum selesai

```bash
npm run lint     # eslint . (next/core-web-vitals + next/typescript)
npm run build    # next build; juga menjalankan type check TS strict
```

- Tidak ada script `test`. Jalankan lint + build setelah mengubah kode.
- Dev server: `npm run dev` (Turbopack). Jika cache `.next` rusak: `npm run dev:clean`.

## Konvensi kode (terlihat di repo)

- TypeScript `strict`; import dengan alias `@/` (root repo).
- App Router: halaman di `app/`, detail di `[id]/`, API di `app/api/**/route.ts`.
- Komponen UI di `components/` (admin di `components/dashboard/`); logika server/data di `lib/`.
- Modul server-only memakai `import "server-only"` (mis. `lib/auth.ts`, `lib/admins.ts`).
- Query DB memakai tagged template ``client`...` `` dari `lib/db.ts` (parameter lewat `${}`; jangan string-concat SQL).
- Auth di route API/halaman admin: pakai `requireSession()` / `requireMasterSession()` / `requireStaffSession()` dari `lib/auth.ts`. `middleware.ts` hanya pre-filter, bukan otorisasi.
- `lib/session.js` deprecated — jangan dipakai untuk kode baru.
- Tailwind: pakai token warna dari `tailwind.config.ts`; jangan hardcode hex baru tanpa alasan.
- Gambar: `next/image`; host eksternal harus ada di `images.remotePatterns` (`next.config.mjs`).
- Teks UI dan pesan error di repo berbahasa Indonesia; ikuti.
- Jaga perubahan kecil dan fokus; jangan refactor di luar permintaan.

## Aturan aman

- **Jangan commit** `.env*`, `env2`, kredensial, atau private key. Jangan baca/cetak nilai file tersebut.
- **Jangan hardcode** secret atau password di kode/skrip. (Catatan: `scripts/create-master-admin.mjs` saat ini memuat kredensial di source — jangan salin; laporkan ke owner.)
- Skrip berikut **mengubah database/Firebase sungguhan**. **Jangan jalankan tanpa izin eksplisit owner**:
  - `npm run db:migrate`
  - `npm run dummy:clear` (dan `dummy:seed`)
  - `npm run create-master-admin`
  - `npm run create-bidang-admins`
  - `fungsionaris:import` bila ada (belum ada di repo ini)
- Lingkungan agent sering tidak punya akses jaringan ke DB/Firebase; jalankan skrip DB di mesin owner.
- Jangan `git push` atau buka PR tanpa izin owner.
- Jangan edit `package-lock.json` manual; jangan tambah dependency tanpa alasan.
- Folder `.claude/`, `.opencode/`, `.impeccable/` adalah konfigurasi tooling; jangan ubah kecuali diminta.
