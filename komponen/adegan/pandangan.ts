import type { SudutPandang } from "./panggung";

export const DAFTAR_PANDANGAN = {
  utuh: { pusat: [0, 46, -16], azimut: 58, elevasi: 34, lebarCm: 214, tinggiCm: 204 },
  sendi: { pusat: [6, 78, -14], azimut: 34, elevasi: 52, lebarCm: 96, tinggiCm: 92 },
  badan: { pusat: [2, 84, 4], azimut: 78, elevasi: 14, lebarCm: 118, tinggiCm: 112 },
  kirim: { pusat: [-8, 84, -30], azimut: 24, elevasi: 34, lebarCm: 100, tinggiCm: 92 },
  layar: { pusat: [0, 86, -58], azimut: 20, elevasi: 12, lebarCm: 52, tinggiCm: 48 },
} satisfies Record<string, SudutPandang>;

export type NamaPandangan = keyof typeof DAFTAR_PANDANGAN;

const KECEPATAN_KAMERA = 3.2;

function dekatkan(dari: number, ke: number, bagian: number): number {
  return dari + (ke - dari) * bagian;
}

/** Kamera berpindah halus antar sudut pandang, atau langsung jika gerak layar dikurangi. */
export function buatPemanduKamera(langsung: boolean) {
  let tujuan: SudutPandang = DAFTAR_PANDANGAN.utuh;
  let sekarang = tujuan;

  const pindah = (nama: NamaPandangan) => {
    tujuan = DAFTAR_PANDANGAN[nama];
    if (langsung) sekarang = tujuan;
  };
  const maju = (detik: number): SudutPandang => {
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
    return sekarang;
  };
  return { pindah, maju };
}
