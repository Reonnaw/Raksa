import { TITIK_AWAL_CM } from "@/lib/level";
import type { Titik } from "@/lib/posisi";
import { SUDUT_BADAN_CONDONG_DERAJAT, SUDUT_DUDUK_TEGAK_DERAJAT } from "@/lib/sumber-simulasi";

const KEKAKUAN_TANGAN = 22;
const KEKAKUAN_BADAN = 30;

type Pegas = { nilai: number; laju: number };

/** Pegas teredam kritis: menyusul tujuan tanpa melewati dan tanpa berayun. */
function majukanPegas(pegas: Pegas, tujuan: number, kekakuan: number, detik: number) {
  const percepatan = kekakuan * (tujuan - pegas.nilai) - 2 * Math.sqrt(kekakuan) * pegas.laju;
  pegas.laju += percepatan * detik;
  pegas.nilai += pegas.laju * detik;
}

function diamkanPegas(pegas: Pegas, nilai: number) {
  pegas.nilai = nilai;
  pegas.laju = 0;
}

/** Tangan dan badan orang di adegan. Keduanya bergerak halus menuju tujuannya. */
export function buatTubuhContoh() {
  const x: Pegas = { nilai: TITIK_AWAL_CM.x, laju: 0 };
  const y: Pegas = { nilai: TITIK_AWAL_CM.y, laju: 0 };
  const badan: Pegas = { nilai: SUDUT_DUDUK_TEGAK_DERAJAT, laju: 0 };
  let tujuan: Titik = TITIK_AWAL_CM;
  let sudutTujuan = SUDUT_DUDUK_TEGAK_DERAJAT;

  const arahkan = (titik: Titik) => {
    tujuan = titik;
  };
  const condongkan = (condong: boolean) => {
    sudutTujuan = condong ? SUDUT_BADAN_CONDONG_DERAJAT : SUDUT_DUDUK_TEGAK_DERAJAT;
  };
  /** Langsung berada di sana tanpa pegas. Sudut null berarti badan dibiarkan seperti adanya. */
  const tempatkan = (titik: Titik, sudutBadan: number | null) => {
    diamkanPegas(x, titik.x);
    diamkanPegas(y, titik.y);
    tujuan = titik;
    if (sudutBadan === null) return;
    diamkanPegas(badan, sudutBadan);
    sudutTujuan = sudutBadan;
  };
  const maju = (detik: number) => {
    majukanPegas(x, tujuan.x, KEKAKUAN_TANGAN, detik);
    majukanPegas(y, tujuan.y, KEKAKUAN_TANGAN, detik);
    majukanPegas(badan, sudutTujuan, KEKAKUAN_BADAN, detik);
    return { x: x.nilai, y: y.nilai, sudutBadan: badan.nilai };
  };
  return { arahkan, condongkan, tempatkan, maju };
}
