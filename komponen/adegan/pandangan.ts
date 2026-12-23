import type { SudutPandang } from "./panggung";

export const DAFTAR_PANDANGAN = {
  utuh: { pusat: [0, 33, -16], azimut: 58, elevasi: 34, lebarCm: 206, tinggiCm: 188 },
  sendi: { pusat: [4, 82, -10], azimut: 128, elevasi: 50, lebarCm: 92, tinggiCm: 84 },
  badan: { pusat: [2, 84, 10], azimut: 78, elevasi: 14, lebarCm: 118, tinggiCm: 112 },
  kirim: { pusat: [-10, 84, -26], azimut: -30, elevasi: 34, lebarCm: 116, tinggiCm: 100 },
  layar: { pusat: [0, 85, -58], azimut: 32, elevasi: 16, lebarCm: 58, tinggiCm: 46 },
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
