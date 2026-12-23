import { ubahKeCm } from "./bidang";
import type { Titik } from "./posisi";
import type { SampelGerak } from "./profil-kecepatan";

const SUDUT_DUDUK_TEGAK_DERAJAT = 0;

/**
 * Mengirim posisi mouse atau sentuhan sebagai sampel gerak pada tiap bingkai layar.
 * Sampel mulai dikirim setelah penunjuk pertama kali menyentuh kanvas.
 * Mengembalikan fungsi untuk berhenti.
 */
export function mulaiSumberSimulasi(
  kanvas: HTMLElement,
  terimaSampel: (sampel: SampelGerak) => void,
): () => void {
  let posisi: Titik | null = null;
  let bingkai = 0;

  const catatPosisi = (peristiwa: PointerEvent) => {
    posisi = ubahKeCm({ x: peristiwa.offsetX, y: peristiwa.offsetY }, kanvas.clientWidth);
  };
  const kirimSampel = (waktu: number) => {
    if (posisi) terimaSampel({ ...posisi, waktu, sudutBadan: SUDUT_DUDUK_TEGAK_DERAJAT });
    bingkai = requestAnimationFrame(kirimSampel);
  };

  kanvas.addEventListener("pointerdown", catatPosisi);
  kanvas.addEventListener("pointermove", catatPosisi);
  bingkai = requestAnimationFrame(kirimSampel);

  return () => {
    kanvas.removeEventListener("pointerdown", catatPosisi);
    kanvas.removeEventListener("pointermove", catatPosisi);
    cancelAnimationFrame(bingkai);
  };
}
