import { describe, expect, it } from "vitest";
import type { CatatanPercobaan } from "../lib/catatan-percobaan";
import { hitungSparc } from "../lib/kemulusan";
import { buatAturanPercobaan } from "../lib/level";
import {
  buatCatatan,
  catatPercobaan,
  mulaiBlokBerikutnya,
  nilaiPercobaan,
  SESI_BARU,
} from "../lib/sesi";
import { buatGerakContoh } from "./gerak-contoh";
import { buatBlokContoh, SPARC_AWAL_CONTOH } from "./hasil-contoh";

const catatSemua = (daftar: CatatanPercobaan[]) =>
  daftar.reduce((sesi, catatan) => catatPercobaan(sesi, catatan, SPARC_AWAL_CONTOH), SESI_BARU);

const buatSelesai = (rekaman = buatGerakContoh({ jarakCm: 20, lamaMs: 1000 })) => ({
  tahap: "selesai" as const,
  berhasil: true,
  waktuGerakMs: 900,
  jarakAkhirCm: 0.5,
  rekaman,
});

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
    expect(nilaiPercobaan(buatSelesai(), 20)).toMatchObject({
      berhasil: true,
      waktuGerakMs: 900,
      jarakAkhirCm: 0.5,
      sparc: expect.closeTo(-1.4, 1),
      indeksKompensasi: 1,
    });
  });
});

describe("buatCatatan", () => {
  const aturan = buatAturanPercobaan(3, 30, 1);

  it("menyimpan level dan target yang dipakai percobaan itu", () => {
    const { target, radiusTargetCm } = aturan;
    const catatan = buatCatatan(buatSelesai(), aturan, { level: 3, sudutAwal: 0 });
    expect(catatan).toMatchObject({ level: 3, target, radiusTargetCm, waktuGerakMs: 900 });
  });

  it("menghitung waktu dari target muncul dan membiarkan sudut yang tidak terbaca", () => {
    const rekaman = [
      { x: 0.1234, y: 10, waktu: 5000.4, sudutBadan: 2.345 },
      { x: 0.1299, y: 10.018, waktu: 5020.4, sudutBadan: null },
    ];
    expect(buatCatatan(buatSelesai(rekaman), aturan, { level: 3, sudutAwal: 0 }).rekaman).toEqual([
      [0.12, 10, 0, 2.35],
      [0.13, 10.02, 20, null],
    ]);
  });

  it.each([
    ["alat, 50 kali per detik", 20],
    ["simulasi, tiap bingkai layar", 1000 / 60],
  ])("kemulusan bisa dihitung ulang dari rekaman %s", (_, selangMs) => {
    const gerak = buatGerakContoh({ jarakCm: 12, lamaMs: 1500, selangMs, getaranCm: 0.2 });
    const catatan = buatCatatan(buatSelesai(gerak), aturan, { level: 3, sudutAwal: 0 });
    const { rekaman = [], sparc } = catatan;
    const ulang = rekaman.map(([x, y, waktu, sudutBadan]) => ({ x, y, waktu, sudutBadan }));
    expect(hitungSparc(ulang)).toBeCloseTo(sparc ?? NaN, 1);
  });
});
