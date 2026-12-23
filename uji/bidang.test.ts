import { describe, expect, it } from "vitest";
import { LUAS_KIPAS_RADIAN, tarikKeKipas, ubahKeCm, ubahKePiksel } from "../lib/bidang";
import { buatAturanPercobaan, LEVEL_TERTINGGI, TITIK_AWAL_CM } from "../lib/level";
import { hitungJarak } from "../lib/posisi";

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

describe("tarikKeKipas", () => {
  const JANGKAUAN_CM = 20;

  it("membiarkan titik yang sudah di dalam kipas", () => {
    const titik = tarikKeKipas({ x: 4, y: 22 }, TITIK_AWAL_CM, JANGKAUAN_CM);
    expect(titik.x).toBeCloseTo(4);
    expect(titik.y).toBeCloseTo(22);
  });

  it("menarik titik yang terlalu jauh ke batas jangkauan", () => {
    const titik = tarikKeKipas({ x: 0, y: 90 }, TITIK_AWAL_CM, JANGKAUAN_CM);
    expect(hitungJarak(titik, TITIK_AWAL_CM)).toBeCloseTo(JANGKAUAN_CM);
  });

  it("menarik titik di belakang badan ke tepi kipas", () => {
    const { x, y } = tarikKeKipas({ x: 15, y: 0 }, TITIK_AWAL_CM, JANGKAUAN_CM);
    expect(Math.atan2(x - TITIK_AWAL_CM.x, y - TITIK_AWAL_CM.y)).toBeCloseTo(LUAS_KIPAS_RADIAN);
  });
});
