import { describe, expect, it } from "vitest";
import { hitungSparc } from "../lib/kemulusan";
import { buatGerakContoh } from "./gerak-contoh";

describe("hitungSparc", () => {
  it("bernilai sekitar -1,4 untuk gerak minimum-jerk 20 cm", () => {
    expect(hitungSparc(buatGerakContoh({ jarakCm: 20, lamaMs: 1000 }))).toBeCloseTo(-1.4, 1);
  });

  it("tidak berubah karena gerak mulus yang lebih lambat", () => {
    expect(hitungSparc(buatGerakContoh({ jarakCm: 20, lamaMs: 4000 }))).toBeCloseTo(-1.4, 1);
  });

  it("lebih rendah untuk gerak bergetar", () => {
    const mulus = hitungSparc(buatGerakContoh({ jarakCm: 20, lamaMs: 1000 }));
    const bergetar = hitungSparc(buatGerakContoh({ jarakCm: 20, lamaMs: 1000, getaranCm: 0.3 }));
    expect(bergetar).toBeLessThan((mulus ?? 0) - 0.2);
  });

  it("memberi null untuk tangan diam", () => {
    expect(hitungSparc(buatGerakContoh({ jarakCm: 0, lamaMs: 1000 }))).toBeNull();
  });
});
