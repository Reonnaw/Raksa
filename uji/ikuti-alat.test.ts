import { describe, expect, it, vi } from "vitest";
import { buatGerakContoh } from "../komponen/adegan/gerakContoh";
import { TITIK_AWAL_CM } from "../lib/level";
import type { SampelGerak } from "../lib/profil-kecepatan";

const buatSampel = (ganti: Partial<SampelGerak> = {}): SampelGerak => ({
  x: 9,
  y: 24,
  waktu: 0,
  sudutBadan: 0,
  ...ganti,
});

/** Lima detik, cukup untuk pegas berhenti. */
function tungguTenang({ maju }: ReturnType<typeof buatGerakContoh>) {
  for (let i = 0; i < 299; i += 1) maju(1 / 60);
  return maju(1 / 60);
}

describe("adegan mengikuti alat", () => {
  it("langsung berada di posisi alat", () => {
    const gerak = buatGerakContoh(vi.fn());
    gerak.ikuti(buatSampel());
    expect(gerak.maju(1 / 60).posisi).toMatchObject({ x: 9, y: 24 });
  });

  it("mengabaikan mouse dan contoh gerak", () => {
    const gerak = buatGerakContoh(vi.fn());
    gerak.ikuti(buatSampel());
    gerak.arahkan({ x: -5, y: 15 });
    gerak.lepaskan();
    gerak.condongkan(true);
    gerak.contohkan();
    expect(tungguTenang(gerak)).toMatchObject({
      posisi: { x: 9, y: 24, sudutBadan: 0 },
      mencontohkan: false,
    });
  });

  it("membatalkan contoh yang sedang berjalan beserta sarannya", () => {
    const onSaran = vi.fn();
    const gerak = buatGerakContoh(onSaran);
    gerak.contohkan();
    tungguTenang(gerak);
    expect(onSaran.mock.lastCall?.[0]).toMatchObject({ jenis: "baik" });

    gerak.contohkan();
    for (let i = 0; i < 60; i += 1) gerak.maju(1 / 60);
    onSaran.mockClear();
    gerak.ikuti(buatSampel());
    for (let i = 0; i < 4; i += 1) tungguTenang(gerak);
    expect(onSaran.mock.calls).toEqual([[null]]);
  });

  it("menghitung sudut badan dari sudut saat mulai mengikuti", () => {
    const gerak = buatGerakContoh(vi.fn());
    gerak.ikuti(buatSampel({ sudutBadan: null }));
    gerak.ikuti(buatSampel({ sudutBadan: 30 }));
    expect(gerak.maju(1 / 60).sudutTerbaca).toBe(0);
    gerak.ikuti(buatSampel({ sudutBadan: 45 }));
    expect(gerak.maju(1 / 60).sudutTerbaca).toBe(15);
  });

  it("membiarkan badan di tempatnya saat sudutnya tidak terbaca", () => {
    const gerak = buatGerakContoh(vi.fn());
    gerak.ikuti(buatSampel({ sudutBadan: 0 }));
    gerak.ikuti(buatSampel({ sudutBadan: 15 }));
    gerak.ikuti(buatSampel({ sudutBadan: null }));
    expect(gerak.maju(1 / 60)).toMatchObject({ posisi: { sudutBadan: 15 }, sudutTerbaca: null });
  });

  it("menegakkan badan yang sedang condong jika alat tidak membaca sudutnya", () => {
    const gerak = buatGerakContoh(vi.fn());
    gerak.condongkan(true);
    tungguTenang(gerak);
    gerak.ikuti(buatSampel({ sudutBadan: null }));
    expect(tungguTenang(gerak).posisi.sudutBadan).toBeCloseTo(0);
  });

  it("kembali ke titik awal setelah berhenti, lalu menurut mouse lagi", () => {
    const gerak = buatGerakContoh(vi.fn());
    gerak.ikuti(buatSampel({ sudutBadan: 0 }));
    gerak.ikuti(buatSampel({ sudutBadan: 20 }));
    gerak.berhentiMengikuti();
    const { posisi } = tungguTenang(gerak);
    expect(posisi.x).toBeCloseTo(TITIK_AWAL_CM.x);
    expect(posisi.y).toBeCloseTo(TITIK_AWAL_CM.y);
    expect(posisi.sudutBadan).toBeCloseTo(0);

    gerak.arahkan({ x: -5, y: 15 });
    expect(tungguTenang(gerak).posisi.x).toBeCloseTo(-5);
  });
});
