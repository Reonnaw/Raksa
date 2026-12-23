import { Vector3, type Object3D } from "three";
import type { Titik } from "@/lib/posisi";
import type { NamaPandangan } from "./pandangan";

export type IsiLabel = {
  benda: Object3D;
  /** Label hanya tampil pada sudut pandang ini. */
  pandangan: NamaPandangan;
  teks: string;
};

const GAYA_LABEL =
  "pointer-events-none absolute top-0 left-0 flex flex-col items-center transition-opacity duration-300 " +
  "after:h-4 after:w-0.5 lg:after:h-8 after:bg-teks";
const GAYA_TULISAN =
  "rounded-sedang border border-garis bg-kartu px-2 text-base font-bold whitespace-nowrap lg:px-3 lg:py-1";

/** Label dibuat di luar React karena letak dan angkanya berubah tiap bingkai. */
export function buatPenempelLabel(
  wadah: HTMLElement,
  jumlah: number,
  cariPiksel: (titik: Vector3) => Titik,
) {
  const daftar = Array.from({ length: jumlah }, () => {
    const label = document.createElement("div");
    const tulisan = document.createElement("span");
    label.className = GAYA_LABEL;
    label.ariaHidden = "true";
    tulisan.className = GAYA_TULISAN;
    label.append(tulisan);
    wadah.append(label);
    return { label, tulisan };
  });

  const tempel = (pandangan: NamaPandangan, isiLabel: IsiLabel[]) => {
    isiLabel.forEach((isi, urutan) => {
      const { label, tulisan } = daftar[urutan];
      const { x, y } = cariPiksel(isi.benda.getWorldPosition(new Vector3()));
      label.style.opacity = isi.pandangan === pandangan ? "1" : "0";
      label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      tulisan.textContent = isi.teks;
    });
  };
  const bongkar = () => daftar.forEach(({ label }) => label.remove());
  return { tempel, bongkar };
}
