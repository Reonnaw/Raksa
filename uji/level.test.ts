import { describe, expect, it } from "vitest";
import { buatAturanPercobaan, hitungUkuranLevel, sesuaiLevel } from "../lib/level";
import { hitungJarak } from "../lib/posisi";

describe("sesuaiLevel", () => {
  it("hanya menerima level 1 sampai 10", () => {
    expect([1, 6, 10].every(sesuaiLevel)).toBe(true);
    expect([0, 11, 2.5, "6", null].some(sesuaiLevel)).toBe(false);
  });
});

describe("hitungUkuranLevel", () => {
  it("memberi target besar, dekat, dan waktu panjang di level 1", () => {
    const ukuran = hitungUkuranLevel(1, 30);
    expect(ukuran.radiusTargetCm).toBeCloseTo(3.2);
    expect(ukuran.jarakCm).toBeCloseTo(13.5);
    expect(ukuran.batasWaktuMs).toBe(12_000);
  });

  it("memberi target kecil, jauh, dan waktu pendek di level 10", () => {
    const ukuran = hitungUkuranLevel(10, 30);
    expect(ukuran.radiusTargetCm).toBeCloseTo(1.4);
    expect(ukuran.jarakCm).toBeCloseTo(27);
    expect(ukuran.batasWaktuMs).toBe(6600);
  });

  it("menjaga celah dari titik awal untuk jangkauan pendek", () => {
    // Tanpa jarak minimal, target level 1 hanya berjarak 3,6 cm dan menimpa titik awal.
    expect(hitungUkuranLevel(1, 8).jarakCm).toBeCloseTo(6.7);
    expect(hitungUkuranLevel(10, 8).jarakCm).toBeCloseTo(7.2);
  });
});

describe("buatAturanPercobaan", () => {
  it("menjaga jarak yang sama ke semua arah target", () => {
    for (let urutan = 0; urutan < 8; urutan += 1) {
      const { titikAwal, target } = buatAturanPercobaan(3, 30, urutan);
      expect(hitungJarak(titikAwal, target)).toBeCloseTo(hitungUkuranLevel(3, 30).jarakCm);
    }
  });

  it("menaruh target pertama lurus di depan titik awal", () => {
    const { titikAwal, target } = buatAturanPercobaan(1, 30, 0);
    expect(target.x).toBeCloseTo(titikAwal.x);
    expect(target.y).toBeGreaterThan(titikAwal.y);
  });
});
