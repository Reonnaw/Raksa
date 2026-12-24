import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "../app/api/hasil/route";
import { hitungRingkasan } from "../lib/ringkasan";
import { buatHasilContoh } from "./hasil-contoh";

const KODE = "kode-uji-yang-panjang";
const HASIL = {
  ...hitungRingkasan([buatHasilContoh()], {
    selesaiPada: new Date("2026-12-24T10:00:00Z"),
    sumber: "alat",
    level: 2,
  }),
  peserta: "P01",
};
const supabase = vi.fn<typeof fetch>();

const minta = (kueri: string, kode = KODE) =>
  GET(new Request(`https://raksa.test/api/hasil${kueri}`, { headers: { "x-kode-akses": kode } }));
const kirim = (isi: unknown, kode = KODE) =>
  POST(
    new Request("https://raksa.test/api/hasil", {
      method: "POST",
      headers: { "x-kode-akses": kode },
      body: JSON.stringify(isi),
    }),
  );

beforeEach(() => {
  vi.stubGlobal("fetch", supabase);
  vi.stubEnv("KODE_AKSES", KODE);
  vi.stubEnv("SUPABASE_URL", "https://contoh.supabase.co/rest/v1/");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "sb_secret_uji");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  supabase.mockReset();
});

describe("/api/hasil", () => {
  it("menyimpan hasil dengan nama kolom tabel dan membuang isian lain", async () => {
    supabase.mockResolvedValue(new Response(null, { status: 201 }));
    expect((await kirim({ ...HASIL, tambahan: "x" })).status).toBe(201);

    const [alamat, pilihan] = supabase.mock.calls[0];
    expect(String(alamat)).toBe(
      "https://contoh.supabase.co/rest/v1/hasil_latihan?on_conflict=peserta%2Cselesai_pada",
    );
    expect(pilihan?.headers).toMatchObject({ apikey: "sb_secret_uji" });
    expect(JSON.parse(String(pilihan?.body))).toEqual({
      peserta: "P01",
      selesai_pada: "2026-12-24T10:00:00.000Z",
      sumber: "alat",
      level: 2,
      jumlah_percobaan: 1,
      jumlah_berhasil: 1,
      jarak_akhir_cm: 1,
      waktu_gerak_ms: 2000,
      variasi_waktu_ms: null,
      sparc: -1.5,
      indeks_kompensasi: 0,
    });
  });

  it("membaca hasil milik satu peserta", async () => {
    supabase.mockResolvedValue(Response.json([HASIL]));
    const jawaban = await minta("?peserta=P01");
    expect(await jawaban.json()).toEqual([HASIL]);
    expect(new URL(String(supabase.mock.calls[0][0])).searchParams.get("peserta")).toBe("eq.P01");
  });

  it("menolak kode yang salah atau kosong tanpa menyentuh Supabase", async () => {
    for (const kode of ["salah", ""]) {
      expect((await minta("?peserta=P01", kode)).status).toBe(401);
      expect((await kirim(HASIL, kode)).status).toBe(401);
    }
    expect(supabase).not.toHaveBeenCalled();
  });

  it("tetap tertutup saat variabel lingkungan kosong", async () => {
    vi.stubEnv("KODE_AKSES", "");
    expect((await minta("?peserta=P01", "")).status).toBe(503);
    expect((await kirim(HASIL, "")).status).toBe(503);
    expect(supabase).not.toHaveBeenCalled();
  });

  it("menolak isian yang tidak dikenal", async () => {
    expect((await minta("?peserta=P01%26select=*")).status).toBe(400);
    expect((await kirim({ ...HASIL, peserta: "Budi" })).status).toBe(400);
    expect((await kirim("{rusak")).status).toBe(400);
    expect(supabase).not.toHaveBeenCalled();
  });

  it("melapor 502 saat Supabase menolak atau tidak terjangkau", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    supabase.mockResolvedValueOnce(new Response("ditolak", { status: 401 }));
    expect((await kirim(HASIL)).status).toBe(502);
    supabase.mockRejectedValueOnce(new TypeError("fetch failed"));
    expect((await minta("?peserta=P01")).status).toBe(502);
  });
});
