import { describe, expect, it } from "vitest";
import { buatPemutarSampel } from "../lib/pemutar-sampel";

/** Enam sampel 50 Hz mulai dari waktu alat tertentu. */
const buatPesan = (mulai: number) =>
  Array.from({ length: 6 }, (_, urutan) => ({
    x: 0,
    y: 0,
    waktu: mulai + urutan * 20,
    sudutBadan: null,
  }));

function siapkanPemutar() {
  const keluar: number[] = [];
  return { keluar, pemutar: buatPemutarSampel(({ waktu }) => keluar.push(waktu)) };
}

describe("buatPemutarSampel", () => {
  it("mengeluarkan sampel sesuai jarak waktunya, bukan sekaligus", () => {
    const { keluar, pemutar } = siapkanPemutar();
    pemutar.tambah(buatPesan(9000), 100);
    expect(keluar).toEqual([9000]);
    pemutar.putar(145);
    expect(keluar).toEqual([9000, 9020, 9040]);
    pemutar.putar(200);
    expect(keluar).toHaveLength(6);
  });

  it("mengejar setelah jaringan tersendat tanpa membuang sampel", () => {
    const { keluar, pemutar } = siapkanPemutar();
    for (const mulai of [0, 120, 240, 360, 480]) pemutar.tambah(buatPesan(mulai), 1000);
    expect(keluar.at(-1)).toBe(340);
    pemutar.putar(1240);
    expect(keluar).toEqual(Array.from({ length: 30 }, (_, urutan) => urutan * 20));
  });
});
