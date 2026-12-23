import type { KeputusanLevel } from "@/lib/keputusan-level";
import { jelaskanKeputusan, tulisJudulKeputusan } from "@/lib/saran";
import { DaftarSyarat } from "./DaftarSyarat";
import { TanggaLevel } from "./TanggaLevel";
import { Tombol } from "./Tombol";

type PropsLayarIstirahat = {
  level: number;
  keputusan: KeputusanLevel;
  onLanjut: () => void;
  onSelesai: () => void;
};

export function LayarIstirahat({ level, keputusan, onLanjut, onSelesai }: PropsLayarIstirahat) {
  return (
    <section className="grid gap-8 rounded-besar border border-garis bg-kartu p-6 lg:grid-cols-[3fr_2fr] lg:gap-14 lg:p-12">
      <div>
        <h2 className="mb-4 text-3xl lg:text-5xl">{tulisJudulKeputusan(level, keputusan)}</h2>
        <p className="mb-8 max-w-[32ch] text-xl">{jelaskanKeputusan(level, keputusan)}</p>
        <p className="mb-4">Istirahat dulu. Lanjutkan saat sudah siap.</p>
        <div className="flex flex-wrap gap-3">
          <Tombol onClick={onLanjut}>Lanjut latihan</Tombol>
          <Tombol ragam="kedua" onClick={onSelesai}>
            Selesai
          </Tombol>
        </div>
      </div>
      <div className="space-y-6">
        <TanggaLevel
          level={keputusan.levelBerikutnya}
          levelSebelumnya={level}
          className="w-full"
        />
        <DaftarSyarat syarat={keputusan.syarat} />
      </div>
    </section>
  );
}
