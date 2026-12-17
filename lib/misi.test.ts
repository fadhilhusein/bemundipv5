// Jalankan: node --test lib/misi.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { flattenText, parseMisi } from "./misi.ts";

test("flattenText meratakan line break sisa salinan PDF", () => {
  assert.equal(
    flattenText("BEM Undip 2026 sebagai Katalisator Rasa guna mewujudkan\ndampak nyata"),
    "BEM Undip 2026 sebagai Katalisator Rasa guna mewujudkan dampak nyata"
  );
  assert.equal(flattenText(null), "");
  assert.equal(flattenText("   "), "");
});

test("parseMisi memecah daftar bernomor dan tidak tersandung angka tahun", () => {
  const raw =
    "1. Mewujudkan tata kelola internal  BEM Undip 2026 yang\nmengedepankan aspek profesionalitas. " +
    "2. Menciptakan arah gerak BEM Undip 2026 yang dapat\ndiandalkan.  " +
    "3. Menjadikan BEM Undip 2026 sebagai pengawal isu.";

  const items = parseMisi(raw);
  assert.equal(items.length, 3);
  assert.equal(
    items[0],
    "Mewujudkan tata kelola internal BEM Undip 2026 yang mengedepankan aspek profesionalitas."
  );
  assert.equal(items[2], "Menjadikan BEM Undip 2026 sebagai pengawal isu.");
  // Tahun di tengah kalimat tidak boleh jadi titik pecah.
  assert.ok(items.every((item) => item.includes("BEM Undip 2026")));
});

test("parseMisi mempertahankan teks tanpa penomoran sebagai satu item", () => {
  assert.deepEqual(parseMisi("Misi tunggal tanpa nomor."), ["Misi tunggal tanpa nomor."]);
  assert.deepEqual(parseMisi(null), []);
  assert.deepEqual(parseMisi("  "), []);
});
