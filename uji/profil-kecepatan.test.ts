import { describe, expect, it } from "vitest";
import { buatProfilKecepatan } from "../lib/profil-kecepatan";
import { buatGerakContoh } from "./gerak-contoh";

describe("buatProfilKecepatan", () => {
  it("menemukan puncak kecepatan gerak minimum-jerk", () => {
    const profil = buatProfilKecepatan(buatGerakContoh({ jarakCm: 20, lamaMs: 1000 }));
    // Puncak teoretis minimum-jerk adalah 1,875 x jarak / lama.
    expect(Math.max(...(profil ?? []))).toBeCloseTo(37.5, 0);
  });

  it("memberi hasil yang hampir sama untuk selang sampel berbeda", () => {
    const rapat = buatProfilKecepatan(buatGerakContoh({ jarakCm: 20, lamaMs: 1000, selangMs: 8 }));
    const renggang = buatProfilKecepatan(buatGerakContoh({ jarakCm: 20, lamaMs: 1000 }));
    expect(rapat).toHaveLength(renggang?.length ?? 0);
    rapat?.forEach((nilai, urutan) => expect(nilai).toBeCloseTo(renggang?.[urutan] ?? 0, 0));
  });

  it("membuang waktu diam sebelum bergerak", () => {
    const tanpaDiam = buatProfilKecepatan(buatGerakContoh({ jarakCm: 20, lamaMs: 1000 }));
    const denganDiam = buatProfilKecepatan(
      buatGerakContoh({ jarakCm: 20, lamaMs: 1000, diamSebelumMs: 1000 }),
    );
    expect(denganDiam).toHaveLength(tanpaDiam?.length ?? 0);
  });

  it("memberi null saat data kosong, terlalu pendek, atau terlalu pelan", () => {
    expect(buatProfilKecepatan([])).toBeNull();
    expect(buatProfilKecepatan(buatGerakContoh({ jarakCm: 5, lamaMs: 100 }))).toBeNull();
    expect(buatProfilKecepatan(buatGerakContoh({ jarakCm: 1, lamaMs: 2000 }))).toBeNull();
  });
});
