import { describe, expect, it } from "vitest";
import {
  hitungJarak,
  hitungPosisi,
  hitungSudutSendi,
  PANJANG_BATANG_1_CM,
  PANJANG_BATANG_2_CM,
} from "../lib/posisi";

describe("hitungPosisi", () => {
  it("memberi x = L1 + L2 saat lengan lurus", () => {
    const posisi = hitungPosisi(0, 0);
    expect(posisi.x).toBeCloseTo(PANJANG_BATANG_1_CM + PANJANG_BATANG_2_CM);
    expect(posisi.y).toBeCloseTo(0);
  });

  it("menghitung siku yang menekuk 90 derajat", () => {
    const posisi = hitungPosisi(0, 90);
    expect(posisi.x).toBeCloseTo(PANJANG_BATANG_1_CM);
    expect(posisi.y).toBeCloseTo(PANJANG_BATANG_2_CM);
  });

  it("mengukur sudut sendi 2 dari arah batang 1", () => {
    const posisi = hitungPosisi(90, -90);
    expect(posisi.x).toBeCloseTo(PANJANG_BATANG_2_CM);
    expect(posisi.y).toBeCloseTo(PANJANG_BATANG_1_CM);
  });
});

describe("hitungJarak", () => {
  it("mengukur jarak lurus dua titik", () => {
    expect(hitungJarak({ x: 1, y: 2 }, { x: 4, y: 6 })).toBe(5);
  });
});

describe("hitungSudutSendi", () => {
  it("mengembalikan sudut yang menghasilkan posisi semula", () => {
    for (const titik of [{ x: 0, y: 10 }, { x: 12, y: 31 }, { x: -14, y: 25 }, { x: 30, y: 8 }]) {
      const { sendi1, sendi2 } = hitungSudutSendi(titik);
      const posisi = hitungPosisi(sendi1, sendi2);
      expect(posisi.x).toBeCloseTo(titik.x);
      expect(posisi.y).toBeCloseTo(titik.y);
    }
  });

  it("menekuk siku ke kanan saat pegangan ada di depan", () => {
    const { sendi1, sendi2 } = hitungSudutSendi({ x: 0, y: 30 });
    expect(sendi1).toBeLessThan(90);
    expect(sendi2).toBeGreaterThan(0);
  });

  it("meluruskan lengan ke arah titik yang terlalu jauh", () => {
    const { sendi1, sendi2 } = hitungSudutSendi({ x: 0, y: 80 });
    expect(sendi1).toBeCloseTo(90);
    expect(sendi2).toBeCloseTo(0);
  });
});
