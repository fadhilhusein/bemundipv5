/** Teks visi/misi di CMS biasanya hasil salin dari PDF, jadi memuat line break
 *  sisa pembungkusan baris yang bukan pemisah makna. Ratakan dulu. */
export function flattenText(raw: string | null | undefined): string {
  return (raw ?? "").replace(/\s+/g, " ").trim();
}

/** Memecah misi bernomor ("1. ... 2. ...") menjadi daftar item.
 *  Kalau teks tidak bernomor, kembalikan satu item utuh supaya isi CMS
 *  dengan format lain tetap tampil, bukan hilang. */
export function parseMisi(raw: string | null | undefined): string[] {
  const flat = flattenText(raw);
  if (!flat) return [];

  // Hanya penomoran di awal item: angka + titik + spasi. "BEM Undip 2026 yang"
  // tidak ikut terpecah karena tahun tidak diikuti titik lalu spasi.
  const items = flat
    .split(/\s*\b\d{1,2}\.\s+/)
    .map((item) => item.trim())
    .filter(Boolean);

  return items.length > 1 ? items : [flat];
}
