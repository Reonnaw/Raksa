import { CanvasTexture } from "three";
import { buatAlat, letakkanDiMeja, TINGGI_GENGGAMAN_CM } from "./alat";
import { buatOrang } from "./orang";
import { buatPanggung, type SudutPandang } from "./panggung";
import { buatRuang } from "./ruang";

const PANDANGAN_UTUH: SudutPandang = {
  pusat: [0, 50, -16],
  azimut: 58,
  elevasi: 36,
  lebarCm: 220,
  tinggiCm: 214,
};

/** Menggambar adegan di dalam wadah. Mengembalikan fungsi untuk membongkarnya. */
export function buatAdegan(wadah: HTMLElement): () => void {
  const panggung = buatPanggung(wadah);
  const { alat, gerakkan: gerakkanAlat } = buatAlat();
  const { orang, gerakkan: gerakkanOrang } = buatOrang();
  panggung.adegan.add(
    buatRuang(new CanvasTexture(document.createElement("canvas"))),
    alat,
    orang,
  );
  const pegangan = { x: 5, y: 24 };
  gerakkanAlat(pegangan);
  gerakkanOrang(letakkanDiMeja(pegangan, TINGGI_GENGGAMAN_CM), 0);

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
