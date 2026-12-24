import { describe, expect, it } from "vitest";
import { hitungRingkasan, sesuaiRingkasan } from "../lib/ringkasan";
import { buatHasilContoh } from "./hasil-contoh";

const KETERANGAN = {
  selesaiPada: new Date("2026-12-23T10:00:00Z"),
  sumber: "alat" as const,
  level: 3,
};

describe("hitungRingkasan", () => {
  it("merangkum hasil dan memakai waktu dari percobaan yang berhasil", () => {
    const hasil = [
      buatHasilContoh({ waktuGerakMs: 1000, jarakAkhirCm: 1, sparc: -1.4, indeksKompensasi: 0 }),
      buatHasilContoh({ waktuGerakMs: 3000, jarakAkhirCm: 2, sparc: -1.6, indeksKompensasi: 1 }),
      buatHasilContoh({
        berhasil: false,
        waktuGerakMs: null,
        jarakAkhirCm: 6,
        sparc: null,
        indeksKompensasi: null,
      }),
    ];

    expect(hitungRingkasan(hasil, KETERANGAN)).toEqual({
      selesaiPada: "2026-12-23T10:00:00.000Z",
      sumber: "alat",
      level: 3,
      jumlahPercobaan: 3,
      jumlahBerhasil: 2,
      jarakAkhirCm: 3,
      waktuGerakMs: 2000,
      variasiWaktuMs: expect.closeTo(1414.2, 1),
      sparc: expect.closeTo(-1.5),
      indeksKompensasi: 0.5,
    });
  });

  it("mengosongkan variasi waktu jika hanya satu percobaan berhasil", () => {
    expect(hitungRingkasan([buatHasilContoh()], KETERANGAN)?.variasiWaktuMs).toBeNull();
  });

  it("memberi null tanpa percobaan", () => {
    expect(hitungRingkasan([], KETERANGAN)).toBeNull();
  });
});

describe("sesuaiRingkasan", () => {
  it("menerima ringkasan yang disimpan dan menolak bentuk lain", () => {
    const tersimpan: unknown = JSON.parse(
      JSON.stringify(hitungRingkasan([buatHasilContoh()], KETERANGAN)),
    );
    expect(sesuaiRingkasan(tersimpan)).toBe(true);
    expect(sesuaiRingkasan({ ...Object(tersimpan), selesaiPada: "kemarin" })).toBe(false);
    expect(sesuaiRingkasan({ sumber: "simulasi" })).toBe(false);
  });
});
