import { createHash, timingSafeEqual } from "node:crypto";
import { sesuaiKiriman } from "@/lib/hasil";
import { sesuaiPeserta } from "@/lib/pengaturan";
import { bacaDariTabel, simpanKeTabel } from "@/lib/tabel-hasil";

const jawab = (status: number) => new Response(null, { status });
const sidik = (teks: string) => createHash("sha256").update(teks).digest();

/** Memeriksa kode akses dulu. 503 berarti variabel lingkungan di server belum lengkap. */
async function layani(request: Request, kerjakan: () => Promise<Response>): Promise<Response> {
  const { KODE_AKSES, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!KODE_AKSES || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return jawab(503);

  const kode = request.headers.get("x-kode-akses") ?? "";
  if (!timingSafeEqual(sidik(kode), sidik(KODE_AKSES))) return jawab(401);

  try {
    return await kerjakan();
  } catch (galat) {
    console.error("Tabel hasil gagal dipakai:", galat);
    return jawab(502);
  }
}

export function GET(request: Request) {
  return layani(request, async () => {
    const peserta = new URL(request.url).searchParams.get("peserta");
    return sesuaiPeserta(peserta) ? Response.json(await bacaDariTabel(peserta)) : jawab(400);
  });
}

export function POST(request: Request) {
  return layani(request, async () => {
    const isi: unknown = await request.json().catch(() => null);
    if (!sesuaiKiriman(isi)) return jawab(400);
    await simpanKeTabel(isi);
    return jawab(201);
  });
}
