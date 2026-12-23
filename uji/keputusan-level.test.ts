import { describe, expect, it } from "vitest";
import { putuskanLevel } from "../lib/keputusan-level";
import { buatBlokContoh, buatHasilContoh, SPARC_AWAL_CONTOH } from "./hasil-contoh";

const putuskan = (level: number, hasil: ReturnType<typeof buatBlokContoh>) =>
  putuskanLevel(level, hasil, SPARC_AWAL_CONTOH);

describe("putuskanLevel", () => {
  it("menurunkan level saat 5 dari 8 berhasil", () => {
    expect(putuskan(4, buatBlokContoh(5))).toMatchObject({ arah: "turun", levelBerikutnya: 3 });
  });

  it("menaikkan level saat 6 dari 8 berhasil, mulus, dan tegak", () => {
    expect(putuskan(4, buatBlokContoh(6))).toMatchObject({ arah: "naik", levelBerikutnya: 5 });
  });

  it("menahan level saat 8 dari 8 berhasil tetapi badan condong", () => {
    const keputusan = putuskan(4, buatBlokContoh(8, { indeksKompensasi: 0.3 }));
    expect(keputusan).toMatchObject({ arah: "tahan", levelBerikutnya: 4 });
    expect(keputusan.syarat).toEqual({ berhasil: "terpenuhi", mulus: "terpenuhi", tegak: "belum" });
  });

  it("menahan level saat kemulusan memburuk lebih dari 30%", () => {
    expect(putuskan(4, buatBlokContoh(8, { sparc: -1.94 })).arah).toBe("naik");
    expect(putuskan(4, buatBlokContoh(8, { sparc: -1.96 })).arah).toBe("tahan");
  });

  it("tidak menaikkan level tanpa data IMU", () => {
    const keputusan = putuskan(4, buatBlokContoh(8, { indeksKompensasi: null }));
    expect(keputusan.arah).toBe("tahan");
    expect(keputusan.syarat.tegak).toBe("tidak-terbaca");
  });

  it("menerima paling banyak 2 dari 8 percobaan yang tidak terbaca", () => {
    const tidakTerbaca = buatHasilContoh({ sparc: null });
    const blok = (jumlah: number) => [
      ...Array.from({ length: jumlah }, () => tidakTerbaca),
      ...buatBlokContoh(8).slice(jumlah),
    ];
    expect(putuskan(4, blok(2)).arah).toBe("naik");
    expect(putuskan(4, blok(3)).arah).toBe("tahan");
  });

  it("menjaga level di antara 1 dan 10", () => {
    expect(putuskan(1, buatBlokContoh(0)).levelBerikutnya).toBe(1);
    expect(putuskan(10, buatBlokContoh(8)).levelBerikutnya).toBe(10);
  });
});
