import { Group, QuadraticBezierCurve3, Vector3 } from "three";
import { buatBola } from "./benda";

const JUMLAH_TITIK = 7;
/** Tangan bergerak sejauh ini supaya satu titik sampai dari ESP32 ke laptop. */
const GERAK_PER_JALUR_CM = 24;
const LAJU_PENUH_CM_PER_DETIK = 12;

/** Titik data dari ESP32 ke laptop. Hanya mengalir saat tangan bergerak. */
export function buatSinyal(dari: Vector3, ke: Vector3) {
  const puncak = dari.clone().lerp(ke, 0.5).add(new Vector3(0, 26, 0));
  const jalur = new QuadraticBezierCurve3(dari, puncak, ke);
  const sinyal = new Group();
  const daftarTitik = Array.from({ length: JUMLAH_TITIK }, () => buatBola(1.3, "gelap"));
  sinyal.add(...daftarTitik);
  let fase = 0;

  const alirkan = (gerakCm: number, detik: number) => {
    fase = (fase + gerakCm / GERAK_PER_JALUR_CM) % 1;
    const laju = detik > 0 ? gerakCm / detik : 0;
    const besar = Math.min(1, laju / LAJU_PENUH_CM_PER_DETIK);
    daftarTitik.forEach((titik, urutan) => {
      jalur.getPoint((fase + urutan / JUMLAH_TITIK) % 1, titik.position);
      titik.scale.setScalar(Math.max(0.001, besar));
    });
  };
  return { sinyal, alirkan };
}
