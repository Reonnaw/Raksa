import { afterEach, describe, expect, it, vi } from "vitest";
import { bacaTeks, simpan, uraikan } from "../lib/penyimpanan";

const sesuaiAngka = (isi: unknown): isi is number => typeof isi === "number";

afterEach(() => vi.unstubAllGlobals());

describe("penyimpanan", () => {
  it("membaca kembali nilai yang disimpan", () => {
    const isi = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      setItem: (kunci: string, teks: string) => isi.set(kunci, teks),
      getItem: (kunci: string) => isi.get(kunci) ?? null,
    });

    expect(simpan("angka", 7)).toBe(true);
    expect(uraikan(bacaTeks("angka") ?? "", sesuaiAngka)).toBe(7);
    expect(bacaTeks("kosong")).toBeNull();
  });

  it("melaporkan kegagalan saat penyimpanan diblokir", () => {
    const tolak = () => {
      throw new Error("diblokir");
    };
    vi.stubGlobal("localStorage", { setItem: tolak, getItem: tolak });

    expect(simpan("angka", 7)).toBe(false);
    expect(bacaTeks("angka")).toBeNull();
  });

  it("menolak isi yang rusak atau bentuknya berbeda", () => {
    expect(uraikan("{rusak", sesuaiAngka)).toBeNull();
    expect(uraikan('"tujuh"', sesuaiAngka)).toBeNull();
  });
});
