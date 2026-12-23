import { describe, expect, it } from "vitest";
import {
  hitungJarak,
  hitungPosisi,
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
