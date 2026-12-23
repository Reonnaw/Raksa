import { afterEach, describe, expect, it, vi } from "vitest";
import type { SampelGerak } from "../lib/profil-kecepatan";
import { mulaiSumberSimulasi } from "../lib/sumber-simulasi";

afterEach(() => vi.unstubAllGlobals());

function siapkanSumber() {
  let bingkaiBerikutnya: FrameRequestCallback | null = null;
  vi.stubGlobal("requestAnimationFrame", (panggil: FrameRequestCallback) => {
    bingkaiBerikutnya = panggil;
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {
    bingkaiBerikutnya = null;
  });

  const kanvas = Object.assign(new EventTarget(), { clientWidth: 600 }) as unknown as HTMLElement;
  const diterima: SampelGerak[] = [];
  let condong = false;
  const berhenti = mulaiSumberSimulasi(
    kanvas,
    (sampel) => diterima.push(sampel),
    () => condong,
  );

  return {
    diterima,
    berhenti,
    condongkanBadan: () => {
      condong = true;
    },
    gerakkan: (offsetX: number, offsetY: number) =>
      kanvas.dispatchEvent(Object.assign(new Event("pointermove"), { offsetX, offsetY })),
    majukanBingkai: (waktu: number) => bingkaiBerikutnya?.(waktu),
  };
}

describe("mulaiSumberSimulasi", () => {
  it("diam sampai penunjuk menyentuh kanvas, lalu terus mengirim posisi terakhir", () => {
    const sumber = siapkanSumber();
    sumber.majukanBingkai(0);
    expect(sumber.diterima).toEqual([]);

    sumber.gerakkan(300, 0);
    sumber.majukanBingkai(16);
    sumber.majukanBingkai(32);
    expect(sumber.diterima).toEqual([
      { x: 0, y: 45, waktu: 16, sudutBadan: 0 },
      { x: 0, y: 45, waktu: 32, sudutBadan: 0 },
    ]);
  });

  it("mengirim sudut 20 derajat saat badan disimulasikan condong", () => {
    const sumber = siapkanSumber();
    sumber.gerakkan(300, 0);
    sumber.condongkanBadan();
    sumber.majukanBingkai(16);
    expect(sumber.diterima[0].sudutBadan).toBe(20);
  });

  it("tidak mengirim sampel lagi setelah dihentikan", () => {
    const sumber = siapkanSumber();
    sumber.gerakkan(300, 0);
    sumber.berhenti();
    sumber.majukanBingkai(16);
    expect(sumber.diterima).toEqual([]);
  });
});
