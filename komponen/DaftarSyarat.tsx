import type { StatusSyarat, SyaratLevel } from "@/lib/keputusan-level";
import { IkonStatus, type JenisIkon } from "./IkonStatus";

type StatusTampil = StatusSyarat | "belum-dinilai";

const NAMA_SYARAT: Record<keyof SyaratLevel, string> = {
  berhasil: "Target tercapai",
  mulus: "Gerak halus",
  tegak: "Badan tegak",
};

const TAMPILAN: Record<StatusTampil, { ikon: JenisIkon; warna: string; teks: string }> = {
  terpenuhi: { ikon: "baik", warna: "text-baik", teks: "sudah" },
  belum: { ikon: "perhatian", warna: "text-perhatian", teks: "belum" },
  "tidak-terbaca": { ikon: "perhatian", warna: "text-perhatian", teks: "tidak terbaca" },
  "belum-dinilai": { ikon: "kosong", warna: "text-redup", teks: "belum dinilai" },
};

/** syarat null berarti belum ada percobaan yang dinilai. */
export function DaftarSyarat({ syarat }: { syarat: SyaratLevel | null }) {
  return (
    <ul className="space-y-2">
      {(Object.keys(NAMA_SYARAT) as (keyof SyaratLevel)[]).map((kunci) => {
        const { ikon, warna, teks } = TAMPILAN[syarat?.[kunci] ?? "belum-dinilai"];
        return (
          <li key={kunci} className={`flex items-start gap-3 ${warna}`}>
            <IkonStatus jenis={ikon} />
            <span>
              {NAMA_SYARAT[kunci]}: {teks}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
