import { JUMLAH_GERAK_AWAL, type KeadaanKalibrasi } from "@/lib/kalibrasi";
import { IkonStatus } from "./IkonStatus";

const URUTAN_TAHAP = ["duduk", "jangkauan", "gerak", "selesai"] as const;

const DAFTAR_LANGKAH = [
  { tahap: "duduk", nama: "Duduk tegak" },
  { tahap: "jangkauan", nama: "Jangkauan nyaman" },
  { tahap: "gerak", nama: "Tiga gerak percobaan" },
] as const;

function tulisHasil(tahap: (typeof URUTAN_TAHAP)[number], keadaan: KeadaanKalibrasi) {
  if (tahap === "jangkauan") {
    if (keadaan.tahap === "gerak") return `${Math.round(keadaan.jangkauanCm)} cm`;
    if (keadaan.tahap === "selesai") return `${Math.round(keadaan.kalibrasi.jangkauanCm)} cm`;
  }
  if (tahap === "gerak" && keadaan.tahap === "gerak") {
    return `${keadaan.daftarSparc.length} dari ${JUMLAH_GERAK_AWAL} selesai`;
  }
  return null;
}

export function LangkahKalibrasi({ keadaan }: { keadaan: KeadaanKalibrasi }) {
  const tahapSekarang = URUTAN_TAHAP.indexOf(keadaan.tahap);

  return (
    <ol className="space-y-4">
      {DAFTAR_LANGKAH.map(({ tahap, nama }, urutan) => {
        const selesai = urutan < tahapSekarang;
        const sekarang = urutan === tahapSekarang;
        const hasil = tulisHasil(tahap, keadaan);
        return (
          <li
            key={tahap}
            aria-current={sekarang ? "step" : undefined}
            className={`flex items-start gap-3 ${
              selesai ? "text-baik" : sekarang ? "font-bold" : "text-redup"
            }`}
          >
            <IkonStatus jenis={selesai ? "baik" : sekarang ? "sekarang" : "nanti"} />
            <span>
              {nama}
              {hasil && <span className="block font-normal text-teks">{hasil}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
