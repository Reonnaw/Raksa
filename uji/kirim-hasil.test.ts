import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HasilLatihan, KirimanLatihan } from "../lib/hasil";
import { ambilRiwayat, kirimAntrean, kirimHasil } from "../lib/kirim-hasil";
import { hitungRingkasan } from "../lib/ringkasan";
import { buatHasilContoh } from "./hasil-contoh";

function buatHasil(jam: number): HasilLatihan {
  const ringkasan = hitungRingkasan([buatHasilContoh()], {
    selesaiPada: new Date(Date.UTC(2026, 11, 24, jam)),
    sumber: "simulasi",
    level: 1,
  });
  if (!ringkasan) throw new Error("ringkasan contoh kosong");
  return { ...ringkasan, peserta: "P01" };
}

/** Rekamannya sengaja jauh lebih besar daripada nilainya. */
const buatKiriman = (jam: number): KirimanLatihan => ({
  ...buatHasil(jam),
  kalibrasi: { jangkauanCm: 26, sudutAwal: 0, sparcAwal: -1.6 },
  percobaan: [buatHasilContoh({ rekaman: Array.from({ length: 300 }, (_, i) => [0, 10, i, 0]) })],
});

const server = vi.fn<typeof fetch>();
const jawab = (status: number) => new Response(null, { status });
const isi = new Map<string, string>();
const bacaSisa = () => JSON.parse(isi.get("raksa.antrean-hasil") ?? "[]");

beforeEach(() => {
  isi.clear();
  vi.stubGlobal("fetch", server);
  vi.stubGlobal("localStorage", {
    setItem: (kunci: string, teks: string) => isi.set(kunci, teks),
    getItem: (kunci: string) => isi.get(kunci) ?? null,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  server.mockReset();
});

describe("kirimHasil", () => {
  it("mengosongkan antrean setelah terkirim", async () => {
    server.mockResolvedValue(jawab(201));
    expect(await kirimHasil(buatHasil(1), "kode")).toBe("terkirim");
    expect(server.mock.calls[0][1]?.headers).toEqual({ "x-kode-akses": "kode" });
    expect(bacaSisa()).toEqual([]);
  });

  it("menahan hasil saat internet putus, lalu mengirimnya bersama yang berikutnya", async () => {
    server.mockRejectedValueOnce(new TypeError("offline"));
    expect(await kirimHasil(buatHasil(1), "kode")).toBe("gagal");
    expect(bacaSisa()).toEqual([buatHasil(1)]);

    server.mockResolvedValue(jawab(201));
    expect(await kirimHasil(buatHasil(2), "kode")).toBe("terkirim");
    expect(server).toHaveBeenCalledTimes(3);
    expect(bacaSisa()).toEqual([]);
  });

  it("mengirim kalibrasi dan rekaman yang tertahan tanpa ada yang berubah", async () => {
    server.mockRejectedValueOnce(new TypeError("offline"));
    await kirimHasil(buatKiriman(1), "kode");
    server.mockResolvedValue(jawab(201));
    await kirimAntrean("kode");
    expect(JSON.parse(String(server.mock.calls[1][1]?.body))).toEqual(buatKiriman(1));
  });

  it("melepas rekaman saat penyimpanan peramban penuh, mulai dari yang terbaru", async () => {
    const ukuranSatu = JSON.stringify(buatKiriman(1)).length;
    let batas = ukuranSatu * 1.5;
    vi.stubGlobal("localStorage", {
      getItem: (kunci: string) => isi.get(kunci) ?? null,
      setItem: (kunci: string, teks: string) => {
        if (teks.length > batas) throw new Error("penuh");
        isi.set(kunci, teks);
      },
    });
    const bacaRekaman = () =>
      bacaSisa().map(({ percobaan }: KirimanLatihan) => percobaan?.[0].rekaman?.length ?? 0);
    server.mockRejectedValue(new TypeError("offline"));

    await kirimHasil(buatKiriman(1), "kode");
    await kirimHasil(buatKiriman(2), "kode");
    expect(bacaRekaman()).toEqual([300, 0]);
    expect(JSON.parse(String(server.mock.calls[2][1]?.body))).toEqual(buatKiriman(2));

    batas = ukuranSatu;
    await kirimHasil(buatKiriman(3), "kode");
    expect(bacaRekaman()).toEqual([0, 0, 0]);
  });

  it("tetap mencoba mengirim saat penyimpanan peramban diblokir", async () => {
    const tolak = () => {
      throw new Error("diblokir");
    };
    vi.stubGlobal("localStorage", { setItem: tolak, getItem: tolak });
    server.mockResolvedValue(jawab(201));
    expect(await kirimHasil(buatHasil(1), "kode")).toBe("terkirim");
  });
});

describe("kirimAntrean", () => {
  it("satu hasil yang ditolak tidak menahan hasil lain", async () => {
    isi.set("raksa.antrean-hasil", JSON.stringify([buatHasil(1), buatHasil(2)]));
    server.mockResolvedValueOnce(jawab(502)).mockResolvedValueOnce(jawab(201));
    expect(await kirimAntrean("kode")).toBe("gagal");
    expect(bacaSisa()).toEqual([buatHasil(1)]);
  });

  it("membedakan kode salah dan server yang belum diatur", async () => {
    isi.set("raksa.antrean-hasil", JSON.stringify([buatHasil(1)]));
    server.mockResolvedValueOnce(jawab(401));
    expect(await kirimAntrean("salah")).toBe("kode-salah");
    server.mockResolvedValueOnce(jawab(503));
    expect(await kirimAntrean("kode")).toBe("belum-diatur");
  });

  it("melewati isi antrean yang rusak", async () => {
    isi.set("raksa.antrean-hasil", JSON.stringify([{ peserta: "P01" }, "x"]));
    expect(await kirimAntrean("kode")).toBe("terkirim");
    expect(server).not.toHaveBeenCalled();
  });
});

describe("ambilRiwayat", () => {
  it("memberi daftar yang sah dan melewati baris yang bentuknya berbeda", async () => {
    server.mockResolvedValue(Response.json([buatHasil(1), { peserta: "P01" }]));
    expect(await ambilRiwayat("P01", "kode")).toEqual({
      status: "terkirim",
      daftar: [buatHasil(1)],
    });
    expect(server.mock.calls[0][0]).toBe("/api/hasil?peserta=P01");
  });

  it("tidak menyamakan kegagalan dengan riwayat kosong", async () => {
    server.mockRejectedValue(new TypeError("offline"));
    expect((await ambilRiwayat("P01", "kode")).status).toBe("gagal");
  });
});
