import { buatAturanPercobaan, TITIK_AWAL_CM } from "@/lib/level";
import { PERCOBAAN_BARU, type AturanPercobaan, type PercobaanSelesai } from "@/lib/percobaan";
import type { Titik } from "@/lib/posisi";
import { pilihSaran, type Saran } from "@/lib/saran";
import { nilaiPercobaan } from "@/lib/sesi";
import { SUDUT_DUDUK_TEGAK_DERAJAT } from "@/lib/sumber-simulasi";
import { majukanPemandangan, PEMANDANGAN_KOSONG } from "../pemandangan";
import { buatTubuhContoh } from "./tubuhContoh";

/** Sependek ini supaya tangan selalu sampai dan kereta alat tidak melewati batas putarnya. */
export const JANGKAUAN_CONTOH_CM = 16;
/** Level tengah, supaya targetnya cukup jauh untuk terlihat. */
export const LEVEL_CONTOH = 6;
/** Patokan kemulusan adegan, karena pengunjung belum mengatur posisi awal. */
const SPARC_AWAL_CONTOH = -1.6;

/** Menjalankan percobaan di adegan dan menilainya dengan aturan latihan yang asli. */
export function buatGerakContoh(onSaran: (saran: Saran) => void) {
  const tubuh = buatTubuhContoh();
  const pemandangan = { ...PEMANDANGAN_KOSONG, jangkauanCm: JANGKAUAN_CONTOH_CM };
  let keadaan = PERCOBAAN_BARU;
  let urutan = 1;
  let waktu = 0;
  let mencontohkan = false;

  const arahkan = (titik: Titik) => {
    mencontohkan = false;
    tubuh.arahkan(titik);
  };
  const lepaskan = () => arahkan(TITIK_AWAL_CM);
  const contohkan = () => {
    lepaskan();
    mencontohkan = true;
  };

  const akhiriPercobaan = (percobaan: PercobaanSelesai) => {
    const hasil = nilaiPercobaan(percobaan, SUDUT_DUDUK_TEGAK_DERAJAT);
    onSaran(pilihSaran(hasil, SPARC_AWAL_CONTOH));
    keadaan = PERCOBAAN_BARU;
    urutan += 1;
    if (mencontohkan) lepaskan();
  };
  const maju = (detik: number) => {
    waktu += detik * 1000;
    const posisi = tubuh.maju(detik);
    const aturan: AturanPercobaan = buatAturanPercobaan(LEVEL_CONTOH, JANGKAUAN_CONTOH_CM, urutan);
    keadaan = majukanPemandangan(pemandangan, keadaan, { ...posisi, waktu }, aturan);
    if (mencontohkan && keadaan.tahap === "menjangkau") tubuh.arahkan(aturan.target);
    if (keadaan.tahap === "selesai") akhiriPercobaan(keadaan);
    return { posisi, pemandangan, mencontohkan };
  };

  return { maju, arahkan, lepaskan, contohkan, condongkan: tubuh.condongkan };
}
