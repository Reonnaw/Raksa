import type { SudutPandang } from "./panggung";

export const DAFTAR_PANDANGAN = {
  utuh: { pusat: [0, 33, -16], azimut: 58, elevasi: 34, lebarCm: 206, tinggiCm: 188 },
  sendi: { pusat: [20, 84, -24], azimut: 75, elevasi: 44, lebarCm: 78, tinggiCm: 64 },
  badan: { pusat: [2, 84, 10], azimut: 78, elevasi: 14, lebarCm: 118, tinggiCm: 112 },
  kirim: { pusat: [-20, 80, -51], azimut: 64, elevasi: 40, lebarCm: 84, tinggiCm: 70 },
  layar: { pusat: [-46, 80, -45], azimut: 62, elevasi: 24, lebarCm: 48, tinggiCm: 43 },
} satisfies Record<string, SudutPandang>;

export type NamaPandangan = keyof typeof DAFTAR_PANDANGAN;

const KECEPATAN_KAMERA = 3.2;

function dekatkan(dari: number, ke: number, bagian: number): number {
  return dari + (ke - dari) * bagian;
}

/** Kamera berpindah halus antar sudut pandang, atau langsung jika gerak layar dikurangi. */
export function buatPemanduKamera(langsung: boolean) {
  let nama: NamaPandangan = "utuh";
  let sekarang: SudutPandang = DAFTAR_PANDANGAN.utuh;

  const pindah = (namaBaru: NamaPandangan) => {
    nama = namaBaru;
    if (langsung) sekarang = DAFTAR_PANDANGAN[nama];
  };
  const maju = (detik: number) => {
    const tujuan: SudutPandang = DAFTAR_PANDANGAN[nama];
    const bagian = 1 - Math.exp(-KECEPATAN_KAMERA * detik);
    const [x, y, z] = sekarang.pusat;
    sekarang = {
      pusat: [
        dekatkan(x, tujuan.pusat[0], bagian),
        dekatkan(y, tujuan.pusat[1], bagian),
        dekatkan(z, tujuan.pusat[2], bagian),
      ],
      azimut: dekatkan(sekarang.azimut, tujuan.azimut, bagian),
      elevasi: dekatkan(sekarang.elevasi, tujuan.elevasi, bagian),
      lebarCm: dekatkan(sekarang.lebarCm, tujuan.lebarCm, bagian),
      tinggiCm: dekatkan(sekarang.tinggiCm, tujuan.tinggiCm, bagian),
    };
    return { nama, sudutPandang: sekarang };
  };
  return { pindah, maju };
}
