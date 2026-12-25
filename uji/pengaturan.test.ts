import { describe, expect, it } from "vitest";
import { pilihKunciKalibrasi } from "../lib/kalibrasi";
import { pilihKunciLevel } from "../lib/level";
import { PENGATURAN_AWAL, sesuaiPengaturan, sesuaiPeserta } from "../lib/pengaturan";

describe("sesuaiPengaturan", () => {
  it("menerima pengaturan awal dan menolak isi yang rusak", () => {
    expect(sesuaiPengaturan(PENGATURAN_AWAL)).toBe(true);
    expect(sesuaiPengaturan({ ...PENGATURAN_AWAL, sumber: "alat", peserta: "P01" })).toBe(true);
    expect(sesuaiPengaturan({ ...PENGATURAN_AWAL, sumber: "lain" })).toBe(false);
    expect(sesuaiPengaturan({ sumber: "alat" })).toBe(false);
    expect(sesuaiPengaturan(null)).toBe(false);
  });
});

describe("sesuaiPeserta", () => {
  it("hanya menerima huruf besar yang diikuti angka", () => {
    expect(["P01", "ABC1234"].every(sesuaiPeserta)).toBe(true);
    expect(["", "p01", "Budi", "P01 Budi", "P01\n"].some(sesuaiPeserta)).toBe(false);
  });
});

describe.each([
  ["pilihKunciKalibrasi", pilihKunciKalibrasi],
  ["pilihKunciLevel", pilihKunciLevel],
])("%s", (_, pilihKunci) => {
  it("memisahkan tiap sumber dan tiap peserta", () => {
    const kunci = [
      PENGATURAN_AWAL,
      { ...PENGATURAN_AWAL, peserta: "P01" },
      { ...PENGATURAN_AWAL, peserta: "P02" },
      { ...PENGATURAN_AWAL, sumber: "alat" as const, peserta: "P01" },
    ].map(pilihKunci);
    expect(new Set(kunci).size).toBe(kunci.length);
  });
});
