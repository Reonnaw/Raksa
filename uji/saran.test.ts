import { describe, expect, it } from "vitest";
import { putuskanLevel, type HasilPercobaan } from "../lib/keputusan-level";
import { jelaskanKeputusan, pilihSaran, tulisJudulKeputusan } from "../lib/saran";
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

describe("keputusan level", () => {
  const putuskan = (level: number, hasil: HasilPercobaan[]) => {
    const keputusan = putuskanLevel(level, hasil, SPARC_AWAL_CONTOH);
    return {
      judul: tulisJudulKeputusan(level, keputusan),
      penjelasan: jelaskanKeputusan(level, keputusan),
    };
  };

  it("menyebut level tujuan dan perubahan target", () => {
    const naik = putuskan(3, buatBlokContoh(8));
    expect(naik.judul).toBe("Naik ke level 4");
    expect(naik.penjelasan).toContain("lebih kecil");

    const turun = putuskan(3, buatBlokContoh(2));
    expect(turun.judul).toBe("Turun ke level 2");
    expect(turun.penjelasan).toContain("lebih besar");
  });

  it("tidak menjanjikan level baru di ujung bawah dan atas", () => {
    const terbawah = putuskan(1, buatBlokContoh(2));
    expect(terbawah.judul).toBe("Tetap di level 1");
    expect(terbawah.penjelasan).toContain("Kita ulangi");

    const teratas = putuskan(10, buatBlokContoh(8));
    expect(teratas.judul).toBe("Tetap di level 10");
    expect(teratas.penjelasan).toContain("level tertinggi");
  });

  it("menyebut syarat yang membuat level ditahan", () => {
    const jelaskan = (ganti: Partial<HasilPercobaan>) =>
      putuskan(3, buatBlokContoh(8, ganti)).penjelasan;
    expect(jelaskan({ indeksKompensasi: 1 })).toContain("badan tegak.");
    expect(jelaskan({ sparc: -4 })).toContain("gerak lebih halus");
    expect(jelaskan({ sparc: null })).toContain("tidak terbaca");
  });
});
