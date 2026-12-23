import { describe, expect, it } from "vitest";
import { TINGGI_BIDANG_CM } from "../lib/bidang";
import {
  catatGerakAwal,
  hitungKemajuanDuduk,
  JANGKAUAN_MAKS_CM,
  KALIBRASI_BARU,
  majukanKalibrasi,
  sesuaiKalibrasi,
  type KeadaanKalibrasi,
} from "../lib/kalibrasi";
import { buatAturanPercobaan, LEVEL_TERTINGGI, TITIK_AWAL_CM } from "../lib/level";

/** Tiap angka adalah jarak tangan dari titik awal (cm) selama 100 ms. */
function jalankan(jarak: number[], sudutBadan: number | null = 5): KeadaanKalibrasi {
  return jarak.reduce<KeadaanKalibrasi>(
    (keadaan, jarakCm, urutan) =>
      majukanKalibrasi(keadaan, {
        waktu: urutan * 100,
        x: TITIK_AWAL_CM.x,
        y: TITIK_AWAL_CM.y + jarakCm,
        sudutBadan,
      }),
    KALIBRASI_BARU,
  );
}

const DUDUK_1500_MS = Array.from({ length: 16 }, () => 0);

describe("majukanKalibrasi", () => {
  it("merekam sudut duduk selama 1,5 detik di titik awal", () => {
    expect(jalankan(DUDUK_1500_MS.slice(1)).tahap).toBe("duduk");
    expect(jalankan(DUDUK_1500_MS)).toMatchObject({ tahap: "jangkauan", sudutAwal: 5 });
  });

  it("mengulang rekaman duduk jika tangan keluar dari titik awal", () => {
    expect(jalankan([0, 0, 0, 6, ...DUDUK_1500_MS.slice(1)]).tahap).toBe("duduk");
  });

  it("mencatat jarak terjauh setelah tangan kembali", () => {
    expect(jalankan([...DUDUK_1500_MS, 10, 22, 12]).tahap).toBe("jangkauan");
    expect(jalankan([...DUDUK_1500_MS, 10, 22, 12, 1])).toEqual({
      tahap: "gerak",
      sudutAwal: 5,
      jangkauanCm: 22,
      daftarSparc: [],
    });
  });

  it("meminta ulang jika jangkauan di bawah 8 cm", () => {
    const terlaluPendek = [...DUDUK_1500_MS, 7, 1];
    expect(jalankan(terlaluPendek)).toMatchObject({ tahap: "jangkauan", terlaluPendek: true });
    expect(jalankan([...terlaluPendek, 8, 1]).tahap).toBe("gerak");
  });

  it("menyimpan sudut awal null jika IMU tidak terbaca", () => {
    expect(jalankan(DUDUK_1500_MS, null)).toMatchObject({ sudutAwal: null });
  });

  it("membatasi jangkauan supaya target terjauh tetap tampil", () => {
    expect(jalankan([...DUDUK_1500_MS, 60, 1])).toMatchObject({ jangkauanCm: JANGKAUAN_MAKS_CM });
    const { target, radiusTargetCm } = buatAturanPercobaan(LEVEL_TERTINGGI, JANGKAUAN_MAKS_CM, 0);
    expect(target.y + radiusTargetCm).toBeLessThan(TINGGI_BIDANG_CM);
  });
});

describe("catatGerakAwal", () => {
  const gerakAwal = { tahap: "gerak" as const, sudutAwal: 5, jangkauanCm: 22 };

  it("memakai nilai tengah dari tiga gerak", () => {
    expect(catatGerakAwal({ ...gerakAwal, daftarSparc: [-1.5, -3] }, -1.8)).toEqual({
      tahap: "selesai",
      kalibrasi: { sudutAwal: 5, jangkauanCm: 22, sparcAwal: -1.8 },
    });
  });

  it("mengulang gerak yang belum bisa dinilai", () => {
    const keadaan = { ...gerakAwal, daftarSparc: [-1.5, -3] };
    expect(catatGerakAwal(keadaan, null)).toEqual(keadaan);
  });
});

describe("sesuaiKalibrasi", () => {
  it("menerima hasil kalibrasi dan menolak bentuk lain", () => {
    const kalibrasi = { sudutAwal: null, jangkauanCm: 22, sparcAwal: -1.5 };
    expect(sesuaiKalibrasi(kalibrasi)).toBe(true);
    expect(sesuaiKalibrasi({ ...kalibrasi, jangkauanCm: 500 })).toBe(false);
    expect(sesuaiKalibrasi({ jangkauanCm: 22 })).toBe(false);
    expect(sesuaiKalibrasi(null)).toBe(false);
  });
});

describe("hitungKemajuanDuduk", () => {
  it("bertambah selama tangan diam di titik awal", () => {
    expect(hitungKemajuanDuduk(KALIBRASI_BARU)).toBe(0);
    expect(hitungKemajuanDuduk(jalankan(DUDUK_1500_MS.slice(0, 7)))).toBeCloseTo(0.4);
  });
});
