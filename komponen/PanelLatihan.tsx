import {
  PERCOBAAN_PER_BLOK,
  periksaSyarat,
  type HasilPercobaan,
} from "@/lib/keputusan-level";
import type { Sumber } from "@/lib/pengaturan";
import type { Sesi } from "@/lib/sesi";
import { DaftarSyarat } from "./DaftarSyarat";
import { IkonStatus } from "./IkonStatus";
import { SosokBadan } from "./SosokBadan";
import { TanggaLevel } from "./TanggaLevel";
import { Tombol } from "./Tombol";

type PropsPanelLatihan = {
  sesi: Sesi;
  sumber: Sumber;
  sparcAwal: number;
  dijeda: boolean;
  badanCondong: boolean;
  onGantiBadanCondong: (condong: boolean) => void;
  onGantiJeda: () => void;
  onSelesai: () => void;
};

function pilihTanda(hasil: HasilPercobaan | undefined, sedangBerjalan: boolean) {
  if (hasil?.berhasil) return { ikon: "baik", warna: "text-baik", teks: "tercapai" } as const;
  if (hasil) return { ikon: "perhatian", warna: "text-perhatian", teks: "belum sampai" } as const;
  if (sedangBerjalan) return { ikon: "sekarang", warna: "text-teks", teks: "sekarang" } as const;
  return { ikon: "nanti", warna: "text-garis", teks: "nanti" } as const;
}

function UrutanPercobaan({ hasilBlok }: { hasilBlok: HasilPercobaan[] }) {
  return (
    <ol className="flex justify-between">
      {Array.from({ length: PERCOBAAN_PER_BLOK }, (_, urutan) => {
        const { ikon, warna, teks } = pilihTanda(hasilBlok[urutan], urutan === hasilBlok.length);
        return (
          <li key={urutan} className={warna}>
            <IkonStatus jenis={ikon} />
            <span className="sr-only">
              Percobaan {urutan + 1}: {teks}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function PanelLatihan({
  sesi: { level, hasilBlok },
  sumber,
  sparcAwal,
  dijeda,
  badanCondong,
  onGantiBadanCondong,
  onGantiJeda,
  onSelesai,
}: PropsPanelLatihan) {
  return (
    <div className="grid gap-6 @lg:grid-cols-2 @lg:gap-10">
      <div className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-4xl leading-none whitespace-nowrap">Level {level}</h2>
          <TanggaLevel level={level} className="h-12 min-w-0" />
        </div>
        <div>
          <p className="mb-2">
            Percobaan {hasilBlok.length + 1} dari {PERCOBAAN_PER_BLOK}
          </p>
          <UrutanPercobaan hasilBlok={hasilBlok} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Tombol onClick={onGantiJeda}>{dijeda ? "Lanjutkan" : "Jeda"}</Tombol>
          <Tombol ragam="kedua" onClick={onSelesai}>
            Selesai
          </Tombol>
        </div>
      </div>
      <div className="space-y-5">
        <h3 className="mb-3 font-bold">Syarat naik level</h3>
        <DaftarSyarat syarat={hasilBlok.length > 0 ? periksaSyarat(hasilBlok, sparcAwal) : null} />
        {sumber === "simulasi" && (
          <label className="flex cursor-pointer items-center gap-4 border-t border-garis pt-5">
            <SosokBadan condong={badanCondong} />
            <span className="flex-1 leading-snug">Simulasikan badan condong</span>
            <input
              type="checkbox"
              className="size-7 shrink-0 accent-aksen"
              checked={badanCondong}
              onChange={(peristiwa) => onGantiBadanCondong(peristiwa.target.checked)}
            />
          </label>
        )}
      </div>
    </div>
  );
}
