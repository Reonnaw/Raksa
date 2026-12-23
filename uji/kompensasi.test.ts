import { describe, expect, it } from "vitest";
import { hitungIndeksKompensasi } from "../lib/kompensasi";

function rekamSudut(daftarSudut: (number | null)[]) {
  return daftarSudut.map((sudutBadan, urutan) => ({ waktu: urutan * 20, x: 0, y: 0, sudutBadan }));
}

describe("hitungIndeksKompensasi", () => {
  it("menghitung bagian sampel saat badan condong", () => {
    expect(hitungIndeksKompensasi(rekamSudut([0, 5, 20, 20]), 0)).toBe(0.5);
  });

  it("membandingkan dengan sudut duduk awal, ke depan dan ke belakang", () => {
    expect(hitungIndeksKompensasi(rekamSudut([20, 25]), 20)).toBe(0);
    expect(hitungIndeksKompensasi(rekamSudut([20, -20]), 0)).toBe(1);
  });

  it("belum menghitung condong tepat di 12 derajat", () => {
    expect(hitungIndeksKompensasi(rekamSudut([12, -12]), 0)).toBe(0);
  });

  it("memberi null saat IMU atau sudut awal tidak terbaca", () => {
    expect(hitungIndeksKompensasi(rekamSudut([null, null]), 0)).toBeNull();
    expect(hitungIndeksKompensasi([], 0)).toBeNull();
    expect(hitungIndeksKompensasi(rekamSudut([0, 0]), null)).toBeNull();
  });
});
