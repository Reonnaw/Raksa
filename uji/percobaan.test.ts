import { describe, expect, it } from "vitest";
import {
  hitungKemajuanBertahan,
  majukanPercobaan,
  PERCOBAAN_BARU,
  type AturanPercobaan,
  type KeadaanPercobaan,
} from "../lib/percobaan";

const ATURAN: AturanPercobaan = {
  titikAwal: { x: 0, y: 10 },
  target: { x: 0, y: 25 },
  radiusTargetCm: 3,
  batasWaktuMs: 2000,
};

/** Menjalankan percobaan dengan posisi y tangan (cm) sebagai fungsi waktu (ms). */
function jalankan(posisiY: (waktu: number) => number, lamaMs: number): KeadaanPercobaan {
  let keadaan = PERCOBAAN_BARU;
  for (let waktu = 0; waktu <= lamaMs; waktu += 20) {
    keadaan = majukanPercobaan(keadaan, { waktu, x: 0, y: posisiY(waktu), sudutBadan: 0 }, ATURAN);
  }
  return keadaan;
}

describe("majukanPercobaan", () => {
  it("memunculkan target setelah tangan 0,6 detik di titik awal", () => {
    expect(jalankan(() => 10, 580).tahap).toBe("menunggu");
    expect(jalankan(() => 10, 600).tahap).toBe("menjangkau");
  });

  it("mengulang hitungan jika tangan keluar dari titik awal", () => {
    const keluarSebentar = (waktu: number) => (waktu === 400 ? 15 : 10);
    expect(jalankan(keluarSebentar, 900).tahap).toBe("menunggu");
    expect(jalankan(keluarSebentar, 1020).tahap).toBe("menjangkau");
  });

  it("berhasil setelah bertahan 0,3 detik di dalam target", () => {
    const hasil = jalankan((waktu) => (waktu < 1600 ? 10 : 24), 1900);
    expect(hasil).toMatchObject({
      tahap: "selesai",
      berhasil: true,
      waktuGerakMs: 1000,
      jarakAkhirCm: 1,
    });
  });

  it("belum berhasil saat waktu habis", () => {
    const hasil = jalankan((waktu) => (waktu < 1600 ? 10 : 18), 2600);
    expect(hasil).toMatchObject({
      tahap: "selesai",
      berhasil: false,
      waktuGerakMs: null,
      jarakAkhirCm: 7,
    });
  });

  it("tidak menghitung target yang hanya dilewati", () => {
    const lewat = (waktu: number) => (waktu < 1000 ? 10 : waktu < 1200 ? 25 : 35);
    expect(jalankan(lewat, 2000).tahap).toBe("menjangkau");
    expect(jalankan(lewat, 2600)).toMatchObject({ tahap: "selesai", berhasil: false });
  });
});

describe("hitungKemajuanBertahan", () => {
  it("mengikuti lama tangan bertahan di titik awal lalu di target", () => {
    expect(hitungKemajuanBertahan(jalankan(() => 20, 300), 300)).toBe(0);
    expect(hitungKemajuanBertahan(jalankan(() => 10, 300), 300)).toBe(0.5);

    const diTarget = jalankan((waktu) => (waktu < 1000 ? 10 : 25), 1140);
    expect(hitungKemajuanBertahan(diTarget, 1150)).toBe(0.5);
  });
});
