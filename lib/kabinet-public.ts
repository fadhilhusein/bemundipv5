import "server-only";

import { unstable_cache } from "next/cache";
import client from "@/lib/db";
import { flattenText, parseMisi } from "@/lib/misi";

export type KabinetProfil = {
  visi: string | null;
  misi: string[];
};

export const getKabinetProfil = unstable_cache(
  async (): Promise<KabinetProfil> => {
    // shortcut: kabinet aktif diambil sebagai baris pertama master_kabinet;
    // ganti kalau tabel sudah punya penanda periode aktif yang eksplisit.
    const rows = (await client`
      SELECT visi_kabinet, misi_kabinet
      FROM master_kabinet
      ORDER BY id_kabinet ASC
      LIMIT 1
    `) as unknown as { visi_kabinet: string | null; misi_kabinet: string | null }[];

    const row = rows[0];
    return {
      visi: flattenText(row?.visi_kabinet) || null,
      misi: parseMisi(row?.misi_kabinet)
    };
  },
  ["kabinet-profil"],
  { tags: ["kabinet"], revalidate: 60 }
);
