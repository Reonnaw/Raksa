import type { KeputusanLevel } from "@/lib/keputusan-level";
import { jelaskanKeputusan } from "@/lib/saran";
import { DaftarSyarat } from "./DaftarSyarat";
import { Kartu } from "./Kartu";
import { PesanStatus } from "./PesanStatus";
import { Tombol } from "./Tombol";

type PropsLayarIstirahat = {
  level: number;
  keputusan: KeputusanLevel;
  onLanjut: () => void;
  onSelesai: () => void;
};

export function LayarIstirahat({ level, keputusan, onLanjut, onSelesai }: PropsLayarIstirahat) {
  const { jenis, teks } = jelaskanKeputusan(level, keputusan);

  return (
    <>
      <PesanStatus jenis={jenis}>{teks}</PesanStatus>
      <Kartu judul="Waktunya istirahat">
        <p className="mb-5">Istirahat dulu. Lanjutkan saat sudah siap.</p>
        <DaftarSyarat syarat={keputusan.syarat} />
      </Kartu>
      <div className="flex flex-wrap gap-3">
        <Tombol onClick={onLanjut}>Lanjut latihan</Tombol>
        <Tombol ragam="kedua" onClick={onSelesai}>
          Selesai
        </Tombol>
      </div>
    </>
  );
}
