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
    <section className="overflow-hidden rounded-besar border border-garis bg-kartu lg:grid lg:min-h-[calc(100dvh-7.75rem)] lg:grid-cols-[3fr_2fr]">
      <div className="flex flex-col justify-center bg-teks p-6 text-kartu lg:p-14">
        <h2 className="mb-4 text-3xl lg:text-6xl lg:leading-tight">
          {tulisJudulKeputusan(level, keputusan)}
        </h2>
        <p className="max-w-[30ch] text-xl lg:text-2xl">{jelaskanKeputusan(level, keputusan)}</p>
      </div>
      <div className="flex flex-col justify-center gap-7 p-6 lg:p-10">
        <TanggaLevel
          level={keputusan.levelBerikutnya}
          levelSebelumnya={level}
          className="w-full max-lg:max-h-28"
        />
        <DaftarSyarat syarat={keputusan.syarat} />
        <div className="border-t border-garis pt-6">
          <p className="mb-4">Istirahat dulu. Lanjutkan saat sudah siap.</p>
          <div className="grid grid-cols-[3fr_2fr] gap-3">
            <Tombol className="px-3!" onClick={onLanjut}>
              Lanjut latihan
            </Tombol>
            <Tombol ragam="kedua" className="px-3!" onClick={onSelesai}>
              Selesai
            </Tombol>
          </div>
        </div>
      </div>
    </section>
  );
}
