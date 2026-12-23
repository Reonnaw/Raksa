import { describe, expect, it } from "vitest";
import { ubahKeCm, ubahKePiksel } from "../lib/bidang";
import { buatAturanPercobaan, LEVEL_TERTINGGI } from "../lib/level";

const LEBAR_PIKSEL = 600;

describe("bidang latihan", () => {
  it("menaruh posisi terjauh di tepi atas layar", () => {
    expect(ubahKePiksel({ x: 0, y: 45 }, LEBAR_PIKSEL)).toEqual({ x: 300, y: 0 });
  });

  it("mengembalikan posisi yang sama setelah diubah bolak-balik", () => {
    const { target } = buatAturanPercobaan(LEVEL_TERTINGGI, 30, 1);
    const kembali = ubahKeCm(ubahKePiksel(target, LEBAR_PIKSEL), LEBAR_PIKSEL);
    expect(kembali.x).toBeCloseTo(target.x);
    expect(kembali.y).toBeCloseTo(target.y);
  });

  it("menarik titik di luar layar ke tepi bidang", () => {
    expect(ubahKeCm({ x: -50, y: 9999 }, LEBAR_PIKSEL)).toEqual({ x: -30, y: 0 });
  });
});
