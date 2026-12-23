import { CanvasTexture } from "three";
import { buatPanggung, type SudutPandang } from "./panggung";
import { buatRuang } from "./ruang";

const PANDANGAN_UTUH: SudutPandang = {
  pusat: [0, 56, -16],
  azimut: 52,
  elevasi: 30,
  lebarCm: 236,
  tinggiCm: 220,
};

/** Menggambar adegan di dalam wadah. Mengembalikan fungsi untuk membongkarnya. */
export function buatAdegan(wadah: HTMLElement): () => void {
  const panggung = buatPanggung(wadah);
  panggung.adegan.add(buatRuang(new CanvasTexture(document.createElement("canvas"))));

  const pengamatUkuran = new ResizeObserver(() => {
    panggung.sesuaikanUkuran();
    panggung.gambar(PANDANGAN_UTUH);
  });
  pengamatUkuran.observe(wadah);

  return () => {
    pengamatUkuran.disconnect();
    panggung.bongkar();
  };
}
