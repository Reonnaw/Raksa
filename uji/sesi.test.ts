import { describe, expect, it } from "vitest";
import type { HasilPercobaan } from "../lib/keputusan-level";
import { catatPercobaan, mulaiBlokBerikutnya, nilaiPercobaan, SESI_BARU } from "../lib/sesi";
import { buatGerakContoh } from "./gerak-contoh";
import { buatBlokContoh, SPARC_AWAL_CONTOH } from "./hasil-contoh";

const catatSemua = (hasil: HasilPercobaan[]) =>
  hasil.reduce((sesi, satuan) => catatPercobaan(sesi, satuan, SPARC_AWAL_CONTOH), SESI_BARU);

describe("sesi latihan", () => {
  it("baru memutuskan level setelah 8 percobaan", () => {
    expect(catatSemua(buatBlokContoh(8).slice(1)).keputusan).toBeNull();
    expect(catatSemua(buatBlokContoh(8)).keputusan).toMatchObject({ arah: "naik" });
  });

  it("memakai level baru di blok berikutnya dan tetap menyimpan semua hasil", () => {
    const sesi = mulaiBlokBerikutnya(catatSemua(buatBlokContoh(8)));
    expect(sesi).toMatchObject({ level: 2, hasilBlok: [], keputusan: null });
    expect(sesi.semuaHasil).toHaveLength(8);
  });
});

describe("nilaiPercobaan", () => {
  it("menilai kemulusan dan badan condong dari rekaman", () => {
    const rekaman = buatGerakContoh({ jarakCm: 20, lamaMs: 1000 });
    const selesai = {
      tahap: "selesai" as const,
      berhasil: true,
      waktuGerakMs: 900,
      jarakAkhirCm: 0.5,
      rekaman,
    };

    expect(nilaiPercobaan(selesai, 20)).toMatchObject({
      berhasil: true,
      waktuGerakMs: 900,
      jarakAkhirCm: 0.5,
      sparc: expect.closeTo(-1.4, 1),
      indeksKompensasi: 1,
    });
  });
});
