import { describe, expect, it } from "vitest";
import { putuskanLevel, type HasilPercobaan } from "../lib/keputusan-level";
import { jelaskanKeputusan, pilihSaran } from "../lib/saran";
import { buatBlokContoh, buatHasilContoh, SPARC_AWAL_CONTOH } from "./hasil-contoh";

const saranUntuk = (ganti: Partial<HasilPercobaan>) =>
  pilihSaran(buatHasilContoh(ganti), SPARC_AWAL_CONTOH).teks;

describe("pilihSaran", () => {
  it("menenangkan saat target belum tercapai, apa pun kondisi lainnya", () => {
    expect(saranUntuk({ berhasil: false, indeksKompensasi: 1 })).toContain("tidak apa-apa");
  });

  it("mendahulukan badan tegak, lalu gerak halus", () => {
    expect(saranUntuk({ indeksKompensasi: 1, sparc: -4 })).toContain("badan tetap tegak");
    expect(saranUntuk({ sparc: -4 })).toContain("lebih halus");
  });

  it("tidak menyebut badan tegak saat sudut badan tidak terbaca", () => {
    expect(saranUntuk({ indeksKompensasi: null })).toBe("Target tercapai. Kita lanjut.");
  });

  it("memberi kabar baik saat semua syarat terpenuhi", () => {
    expect(saranUntuk({})).toContain("Gerak halus dan badan tegak");
  });
});

describe("jelaskanKeputusan", () => {
  const jelaskan = (level: number, hasil: HasilPercobaan[]) =>
    jelaskanKeputusan(level, putuskanLevel(level, hasil, SPARC_AWAL_CONTOH)).teks;

  it("menyebut level tujuan saat naik dan turun", () => {
    expect(jelaskan(3, buatBlokContoh(8))).toContain("naik ke level 4");
    expect(jelaskan(3, buatBlokContoh(2))).toContain("di level 2");
  });

  it("tidak menjanjikan level baru di ujung bawah dan atas", () => {
    expect(jelaskan(1, buatBlokContoh(2))).toContain("ulangi level 1");
    expect(jelaskan(10, buatBlokContoh(8))).toContain("level tertinggi");
  });

  it("menyebut syarat yang membuat level ditahan", () => {
    expect(jelaskan(3, buatBlokContoh(8, { indeksKompensasi: 1 }))).toContain("badan tegak.");
    expect(jelaskan(3, buatBlokContoh(8, { sparc: -4 }))).toContain("gerak lebih halus");
    expect(jelaskan(3, buatBlokContoh(8, { sparc: null }))).toContain("tidak terbaca");
  });
});
