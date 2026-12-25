import { Vector3 } from "three";
import { tarikKeKipas } from "@/lib/bidang";
import { BATAS_CONDONG_DERAJAT } from "@/lib/kompensasi";
import { TITIK_AWAL_CM } from "@/lib/level";
import { hitungJarak, hitungSudutSendi, type SudutSendi } from "@/lib/posisi";
import type { SampelGerak } from "@/lib/profil-kecepatan";
import type { Saran } from "@/lib/saran";
import { bacaWarnaBidang } from "../gambarBidang";
import { bacaDariMeja, buatAlat, letakkanDiMeja, TINGGI_GENGGAMAN_CM } from "./alat";
import { buatGerakContoh, JANGKAUAN_CONTOH_CM, LEVEL_CONTOH } from "./gerakContoh";
import { buatPenempelLabel, type IsiLabel } from "./label";
import { buatLayarLaptop } from "./layarLaptop";
import { buatOrang } from "./orang";
import { buatPemanduKamera, type NamaPandangan } from "./pandangan";
import { buatPanggung } from "./panggung";
import { buatRuang, SISI_LAPTOP } from "./ruang";
import { buatSinyal } from "./sinyal";

/** Gambar berhenti diperbarui setelah selama ini tanpa gerakan, supaya hemat daya. */
const JEDA_SEBELUM_DIAM_MS = 2500;
const LANGKAH_MAKS_DETIK = 0.1;

type PilihanAdegan = {
  /** Kamera langsung berpindah dan contoh gerak tidak diputar sendiri. */
  kurangiGerak: boolean;
  onSaran: (saran: Saran | null) => void;
};

/** Menyusun semua benda dan mengembalikan fungsi untuk memajukan adegan sesaat. */
function susunAdegan(wadah: HTMLElement, { kurangiGerak, onSaran }: PilihanAdegan) {
  const panggung = buatPanggung(wadah);
  const layar = buatLayarLaptop(bacaWarnaBidang(wadah));
  const alat = buatAlat();
  const orang = buatOrang();
  alat.alat.updateMatrixWorld(true);
  const { sinyal, alirkan } = buatSinyal(
    alat.esp32.getWorldPosition(new Vector3()),
    SISI_LAPTOP,
  );
  panggung.adegan.add(buatRuang(layar.tekstur), alat.alat, orang.orang, sinyal);

  /** Tanda minus sendi 2 hanya berarti menekuk ke kiri, jadi tidak ikut ditulis. */
  const tulisLabel = (
    { sendi1, sendi2 }: SudutSendi,
    sudutTerbaca: number | null,
  ): IsiLabel[] => [
    { benda: alat.sendi1, pandangan: "sendi", teks: `Sendi 1: ${Math.round(sendi1)}°` },
    { benda: alat.sendi2, pandangan: "sendi", teks: `Sendi 2: ${Math.round(Math.abs(sendi2))}°` },
    {
      benda: orang.punggung,
      pandangan: "badan",
      teks: `Badan: ${sudutTerbaca === null ? "tidak terbaca" : `${Math.round(sudutTerbaca)}°`}`,
    },
    { benda: alat.esp32, pandangan: "kirim", teks: "ESP32" },
  ];
  const label = buatPenempelLabel(wadah, 4, panggung.cariPiksel);

  const gerak = buatGerakContoh(onSaran);
  const kamera = buatPemanduKamera(kurangiGerak);
  let tanganSebelumnya = TITIK_AWAL_CM;

  const maju = (detik: number): boolean => {
    const { posisi, sudutTerbaca, pemandangan, mencontohkan } = gerak.maju(detik);
    const badanCondong =
      sudutTerbaca === null ? null : Math.abs(sudutTerbaca) > BATAS_CONDONG_DERAJAT;
    const sudutSendi = hitungSudutSendi(posisi);
    const letakTangan = letakkanDiMeja(posisi, TINGGI_GENGGAMAN_CM);
    alat.gerakkan(sudutSendi, orang.gerakkan(letakTangan, posisi.sudutBadan));
    alirkan(hitungJarak(posisi, tanganSebelumnya), detik);
    tanganSebelumnya = posisi;
    layar.gambar({ pemandangan, level: LEVEL_CONTOH, badanCondong });
    const { nama, sudutPandang } = kamera.maju(detik);
    sinyal.visible = nama === "utuh" || nama === "kirim";
    panggung.gambar(sudutPandang);
    label.tempel(nama, tulisLabel(sudutSendi, sudutTerbaca));
    return mencontohkan;
  };
  const bongkar = () => {
    label.bongkar();
    panggung.bongkar();
  };
  return { panggung, gerak, kamera, maju, bongkar };
}

/** Menjalankan bingkai demi bingkai hanya selama masih ada yang bergerak. */
function buatPutaranBingkai(maju: (detik: number) => boolean) {
  let bingkai = 0;
  let sebelumnya = 0;
  let aktifSampai = 0;

  const jalankan = (waktu: number) => {
    const detik = Math.min(LANGKAH_MAKS_DETIK, Math.max(0, waktu - sebelumnya) / 1000);
    sebelumnya = waktu;
    const masihBergerak = maju(detik) || waktu < aktifSampai;
    bingkai = masihBergerak ? requestAnimationFrame(jalankan) : 0;
  };
  const bangunkan = () => {
    aktifSampai = performance.now() + JEDA_SEBELUM_DIAM_MS;
    if (bingkai !== 0) return;
    sebelumnya = performance.now();
    bingkai = requestAnimationFrame(jalankan);
  };
  return { bangunkan, hentikan: () => cancelAnimationFrame(bingkai) };
}

export function buatAdegan(wadah: HTMLElement, pilihan: PilihanAdegan) {
  const { panggung, gerak, kamera, maju, bongkar } = susunAdegan(wadah, pilihan);
  const { bangunkan, hentikan } = buatPutaranBingkai(maju);

  const ikutiPenunjuk = (peristiwa: PointerEvent) => {
    const titik = panggung.cariTitikMendatar(peristiwa, TINGGI_GENGGAMAN_CM);
    if (!titik) return;
    gerak.arahkan(tarikKeKipas(bacaDariMeja(titik), TITIK_AWAL_CM, JANGKAUAN_CONTOH_CM));
    bangunkan();
  };
  const lepaskanTangan = () => {
    gerak.lepaskan();
    bangunkan();
  };
  panggung.kanvas.addEventListener("pointerdown", ikutiPenunjuk);
  panggung.kanvas.addEventListener("pointermove", ikutiPenunjuk);
  panggung.kanvas.addEventListener("pointerleave", lepaskanTangan);

  const pengamatUkuran = new ResizeObserver(() => {
    panggung.sesuaikanUkuran();
    bangunkan();
  });
  pengamatUkuran.observe(wadah);

  return {
    contohkan: () => {
      gerak.contohkan();
      bangunkan();
    },
    condongkan: (condong: boolean) => {
      gerak.condongkan(condong);
      bangunkan();
    },
    /** Mulai sampel pertama, adegan digerakkan alat sampai berhentiMengikuti dipanggil. */
    ikuti: (sampel: SampelGerak) => {
      gerak.ikuti(sampel);
      bangunkan();
    },
    berhentiMengikuti: () => {
      gerak.berhentiMengikuti();
      bangunkan();
    },
    /** Tiap sudut pandang baru disertai satu contoh gerak, lalu berhenti. */
    lihat: (pandangan: NamaPandangan) => {
      kamera.pindah(pandangan);
      if (!pilihan.kurangiGerak) gerak.contohkan();
      bangunkan();
    },
    bongkar: () => {
      hentikan();
      pengamatUkuran.disconnect();
      bongkar();
    },
  };
}

export type Adegan = ReturnType<typeof buatAdegan>;
