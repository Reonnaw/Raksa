import { buatAturanPercobaan, TITIK_AWAL_CM } from "@/lib/level";
import { PERCOBAAN_BARU, type AturanPercobaan, type PercobaanSelesai } from "@/lib/percobaan";
import type { Titik } from "@/lib/posisi";
import type { SampelGerak } from "@/lib/profil-kecepatan";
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

/**
 * Menjalankan percobaan di adegan dan menilainya dengan aturan latihan yang asli.
 * Saran null berarti saran sebelumnya tidak berlaku lagi.
 */
export function buatGerakContoh(onSaran: (saran: Saran | null) => void) {
  const tubuh = buatTubuhContoh();
  const pemandangan = { ...PEMANDANGAN_KOSONG, jangkauanCm: JANGKAUAN_CONTOH_CM };
  let keadaan = PERCOBAAN_BARU;
  let urutan = 1;
  let waktu = 0;
  let mencontohkan = false;
  /** Selama mengikuti alat, mouse dan contoh gerak diabaikan supaya tidak berebut tangan. */
  let mengikuti = false;
  let sudutAwal: number | null = null;
  let badanTerbaca = true;

  const arahkan = (titik: Titik) => {
    if (mengikuti) return;
    mencontohkan = false;
    tubuh.arahkan(titik);
  };
  const lepaskan = () => arahkan(TITIK_AWAL_CM);
  const contohkan = () => {
    if (mengikuti) return;
    lepaskan();
    mencontohkan = true;
  };
  const condongkan = (condong: boolean) => {
    if (!mengikuti) tubuh.condongkan(condong);
  };

  /** Tangan dan badan kembali ke awal, lalu percobaan yang sedang berjalan diulang. */
  const berhentiMengikuti = () => {
    mengikuti = false;
    sudutAwal = null;
    badanTerbaca = true;
    lepaskan();
    condongkan(false);
    keadaan = PERCOBAAN_BARU;
    Object.assign(pemandangan, { target: null, hasil: null, jejak: [] });
    onSaran(null);
  };
  /** Menampilkan posisi alat apa adanya. */
  const ikuti = ({ x, y, sudutBadan }: SampelGerak) => {
    if (!mengikuti) berhentiMengikuti();
    mengikuti = true;
    // Sudut pertama dianggap duduk tegak, karena letak sensor di badan tidak selalu sama.
    sudutAwal ??= sudutBadan;
    badanTerbaca = sudutBadan !== null;
    tubuh.tempatkan({ x, y }, sudutBadan === null ? null : sudutBadan - (sudutAwal ?? 0));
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
    const sudutTerbaca = badanTerbaca ? posisi.sudutBadan : null;
    const sampel: SampelGerak = { ...posisi, waktu, sudutBadan: sudutTerbaca };
    const aturan: AturanPercobaan = buatAturanPercobaan(LEVEL_CONTOH, JANGKAUAN_CONTOH_CM, urutan);
    keadaan = majukanPemandangan(pemandangan, keadaan, sampel, aturan);
    if (mencontohkan && keadaan.tahap === "menjangkau") tubuh.arahkan(aturan.target);
    if (keadaan.tahap === "selesai") akhiriPercobaan(keadaan);
    return { posisi, sudutTerbaca, pemandangan, mencontohkan };
  };

  return { maju, arahkan, lepaskan, contohkan, condongkan, ikuti, berhentiMengikuti };
}
