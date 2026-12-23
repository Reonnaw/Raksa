import { describe, expect, it } from "vitest";
import type { HasilPercobaan } from "../lib/keputusan-level";
import { pilihSaran } from "../lib/saran";
import { buatHasilContoh, SPARC_AWAL_CONTOH } from "./hasil-contoh";

const saranUntuk = (ganti: Partial<HasilPercobaan>) =>
  pilihSaran(buatHasilContoh(ganti), SPARC_AWAL_CONTOH).teks;

describe("pilihSaran", () => {
  it("menenangkan saat target belum tercapai, apa pun kondisi lainnya", () => {
    expect(saranUntuk({ berhasil: false, indeksKompensasi: 1 })).toContain("tidak apa-apa");
  });

  it("mendahulukan badan tegak, lalu gerak halus", () => {
    expect(saranUntuk({ indeksKompensasi: 1, sparc: -4 })).toContain("badan tetap tegak");
    expect(saranUntuk({ sparc: -4 })).toContain("lebih perlahan");
  });

  it("tidak menyebut badan tegak saat sudut badan tidak terbaca", () => {
    expect(saranUntuk({ indeksKompensasi: null })).toBe("Target tercapai. Kita lanjut.");
  });

  it("memberi kabar baik saat semua syarat terpenuhi", () => {
    expect(saranUntuk({})).toContain("Gerak halus dan badan tegak");
  });
});
