import { describe, expect, it } from "vitest";
import { buatTanganMenggenggam, buatTanganRebah } from "../komponen/adegan/tangan";

describe("kulit tangan", () => {
  it.each([
    ["kanan", buatTanganMenggenggam],
    ["kiri", buatTanganRebah],
  ])("tangan %s tertutup rapat, jadi tidak ada jari yang terpotong", (_, buatTangan) => {
    const urutan = [...(buatTangan().tangan.geometry.index?.array ?? [])];
    expect(urutan.length).toBeGreaterThan(0);

    // Di kulit yang rapat, tiap sisi segitiga dilewati tetangganya dari arah sebaliknya.
    const daftarSisi = new Set(
      urutan.map((titik, i) => `${titik} ${urutan[i % 3 === 2 ? i - 2 : i + 1]}`),
    );
    const terbuka = [...daftarSisi].filter(
      (sisi) => !daftarSisi.has(sisi.split(" ").reverse().join(" ")),
    );
    expect(terbuka).toEqual([]);
  });
});
