import { describe, expect, it } from "vitest";
import { bacaPesanAlat } from "../lib/pesan-alat";
import { PANJANG_BATANG_1_CM, PANJANG_BATANG_2_CM, POROS_ALAT_CM } from "../lib/posisi";

const DATA = { joint_1: -38, joint_2: -94, trunk_angle: 2.1, timestamp: 120340 };

describe("bacaPesanAlat", () => {
  it("menghitung posisi dari poros sesuai contoh tim alat", () => {
    const [sampel] = bacaPesanAlat(JSON.stringify(DATA));
    expect(sampel.x - POROS_ALAT_CM.x).toBeCloseTo(3, 1);
    expect(sampel.y - POROS_ALAT_CM.y).toBeCloseTo(-34, 1);
    expect(sampel).toMatchObject({ waktu: 120340, sudutBadan: 2.1 });
  });

  it("membaca -90 dan 0 sebagai lengan lurus ke arah pengguna", () => {
    const [{ x, y }] = bacaPesanAlat(JSON.stringify({ ...DATA, joint_1: -90, joint_2: 0 }));
    expect(x).toBeCloseTo(POROS_ALAT_CM.x);
    expect(y).toBeCloseTo(POROS_ALAT_CM.y - PANJANG_BATANG_1_CM - PANJANG_BATANG_2_CM);
  });

  it("membaca beberapa data sesuai urutannya dan melewati yang rusak", () => {
    const pesan = [DATA, { ...DATA, joint_2: null }, { ...DATA, timestamp: 120360 }];
    expect(bacaPesanAlat(JSON.stringify(pesan)).map(({ waktu }) => waktu)).toEqual([
      120340, 120360,
    ]);
  });

  it("mengosongkan sudut badan jika IMU terlepas", () => {
    expect(bacaPesanAlat(JSON.stringify({ ...DATA, trunk_angle: null }))[0].sudutBadan).toBeNull();
  });

  it("memberi daftar kosong untuk pesan yang bukan data alat", () => {
    for (const teks of ["", "{rusak", "null", "7", "[]"]) expect(bacaPesanAlat(teks)).toEqual([]);
  });
});
