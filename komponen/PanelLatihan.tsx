import { PERCOBAAN_PER_BLOK, periksaSyarat } from "@/lib/keputusan-level";
import { pilihSaran } from "@/lib/saran";
import type { Sesi } from "@/lib/sesi";
import { DaftarSyarat } from "./DaftarSyarat";
import { Kartu } from "./Kartu";
import { PesanStatus } from "./PesanStatus";
import { Tombol } from "./Tombol";

type PropsPanelLatihan = {
  sesi: Sesi;
  sparcAwal: number;
  targetTampil: boolean;
  dijeda: boolean;
  badanCondong: boolean;
  onGantiBadanCondong: (condong: boolean) => void;
  onGantiJeda: () => void;
  onSelesai: () => void;
};

function pilihPetunjuk(dijeda: boolean, targetTampil: boolean): string {
  if (dijeda) return "Latihan dijeda. Istirahat selama yang kamu perlu.";
  if (targetTampil) return "Gerakkan perlahan ke lingkaran target.";
  return "Kembali ke lingkaran bawah, lalu diam sebentar.";
}

export function PanelLatihan({
  sesi: { level, hasilBlok },
  sparcAwal,
  targetTampil,
  dijeda,
  badanCondong,
  onGantiBadanCondong,
  onGantiJeda,
  onSelesai,
}: PropsPanelLatihan) {
  const hasilTerakhir = hasilBlok.at(-1);
  const saran = hasilTerakhir ? pilihSaran(hasilTerakhir, sparcAwal) : null;

  return (
    <>
      <Kartu judul={`Level ${level}`}>
        <p className="mb-3 text-redup">
          Percobaan {hasilBlok.length + 1} dari {PERCOBAAN_PER_BLOK}
        </p>
        <p className="mb-5">{pilihPetunjuk(dijeda, targetTampil)}</p>
        <DaftarSyarat syarat={hasilTerakhir ? periksaSyarat(hasilBlok, sparcAwal) : null} />
      </Kartu>
      {saran && <PesanStatus jenis={saran.jenis}>{saran.teks}</PesanStatus>}
      <div className="flex flex-wrap gap-3">
        <Tombol onClick={onGantiJeda}>{dijeda ? "Lanjutkan" : "Jeda"}</Tombol>
        <Tombol ragam="kedua" onClick={onSelesai}>
          Selesai
        </Tombol>
      </div>
      <label className="flex min-h-14 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          className="size-6 shrink-0 accent-aksen"
          checked={badanCondong}
          onChange={(peristiwa) => onGantiBadanCondong(peristiwa.target.checked)}
        />
        Simulasikan badan condong
      </label>
    </>
  );
}
