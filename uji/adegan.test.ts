import {
  CapsuleGeometry,
  CylinderGeometry,
  Mesh,
  Texture,
  Vector3,
  type Object3D,
} from "three";
import { describe, expect, it } from "vitest";
import { buatAlat, letakkanDiMeja, TINGGI_GENGGAMAN_CM } from "../komponen/adegan/alat";
import { JANGKAUAN_CONTOH_CM } from "../komponen/adegan/gerakContoh";
import { buatOrang } from "../komponen/adegan/orang";
import { buatLaptop, buatMeja } from "../komponen/adegan/ruang";
import { LUAS_KIPAS_RADIAN } from "../lib/bidang";
import { TITIK_AWAL_CM } from "../lib/level";
import { hitungSudutSendi, type Titik } from "../lib/posisi";
import { SUDUT_BADAN_CONDONG_DERAJAT, SUDUT_DUDUK_TEGAK_DERAJAT } from "../lib/sumber-simulasi";

const LANGKAH = [0, 0.25, 0.5, 0.75, 1];

/** Titik di seluruh kipas yang bisa dicapai tangan di adegan. */
const DAFTAR_TITIK: Titik[] = LANGKAH.flatMap((jauh) =>
  LANGKAH.map((miring) => {
    const arah = (2 * miring - 1) * LUAS_KIPAS_RADIAN;
    const jarak = jauh * JANGKAUAN_CONTOH_CM;
    return {
      x: TITIK_AWAL_CM.x + jarak * Math.sin(arah),
      y: TITIK_AWAL_CM.y + jarak * Math.cos(arah),
    };
  }),
);

function kumpulkanMesh(induk: Object3D): Mesh[] {
  const daftar: Mesh[] = [];
  induk.updateMatrixWorld(true);
  induk.traverse((benda) => {
    if (benda instanceof Mesh) daftar.push(benda);
  });
  return daftar;
}

/** Titik wakil sebuah benda beserta tebal bulat di sekelilingnya. */
function ambilTitikWakil({ geometry, matrixWorld }: Mesh): { titik: Vector3; tebal: number }[] {
  if (geometry instanceof CapsuleGeometry) {
    const { radius, height } = geometry.parameters;
    return Array.from({ length: 31 }, (_, i) => ({
      titik: new Vector3(0, (i / 30 - 0.5) * height, 0).applyMatrix4(matrixWorld),
      tebal: radius,
    }));
  }
  const letak = geometry.getAttribute("position");
  return Array.from({ length: letak.count }, (_, i) => ({
    titik: new Vector3().fromBufferAttribute(letak, i).applyMatrix4(matrixWorld),
    tebal: 0,
  }));
}

/** Jarak ke permukaan balok atau tabung, nol jika titiknya ada di dalam. */
function ukurJarak({ x, y, z }: Vector3, { geometry }: Mesh): number {
  if (geometry instanceof CylinderGeometry) {
    const { radiusTop, height } = geometry.parameters;
    return Math.hypot(
      Math.max(0, Math.hypot(x, z) - radiusTop),
      Math.max(0, Math.abs(y) - height / 2),
    );
  }
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  return geometry.boundingBox?.distanceToPoint(new Vector3(x, y, z)) ?? Infinity;
}

/** Celah tersempit dalam cm. Nol atau negatif berarti ada yang tembus. */
function hitungCelah(benda: Object3D, rintangan: Object3D): number {
  const daftarTitik = kumpulkanMesh(benda).flatMap(ambilTitikWakil);
  const celahTiapRintangan = kumpulkanMesh(rintangan).map((mesh) => {
    const keLokal = mesh.matrixWorld.clone().invert();
    return daftarTitik.reduce((tersempit, { titik, tebal }) => {
      const jarak = ukurJarak(titik.clone().applyMatrix4(keLokal), mesh);
      return Math.min(tersempit, jarak - tebal);
    }, Infinity);
  });
  return Math.min(...celahTiapRintangan);
}

function ambilBagian(induk: Object3D, nama: string): Object3D {
  const bagian = induk.getObjectByName(nama);
  if (!bagian) throw new Error(`Bagian "${nama}" tidak ada di adegan`);
  return bagian;
}

describe.each([
  ["duduk tegak", SUDUT_DUDUK_TEGAK_DERAJAT],
  ["badan condong", SUDUT_BADAN_CONDONG_DERAJAT],
])("orang dan alat di adegan saat %s", (_, sudutBadan) => {
  const { alat, gerakkan: gerakkanAlat } = buatAlat();
  const { orang, gerakkan: gerakkanOrang } = buatOrang();
  const meja = buatMeja();
  const laptop = buatLaptop(new Texture());

  /** Celah tersempit di antara semua letak tangan. */
  const cariCelahTersempit = (benda: Object3D, rintangan: Object3D) =>
    Math.min(
      ...DAFTAR_TITIK.map((titik) => {
        gerakkanAlat(hitungSudutSendi(titik));
        gerakkanOrang(letakkanDiMeja(titik, TINGGI_GENGGAMAN_CM), sudutBadan);
        return hitungCelah(benda, rintangan);
      }),
    );

  it.each(["lengan kanan", "lengan kiri"])("%s tidak menembus alat, meja, atau laptop", (nama) => {
    const lengan = ambilBagian(orang, nama);
    for (const rintangan of [alat, meja, laptop]) {
      expect(cariCelahTersempit(lengan, rintangan)).toBeGreaterThan(0);
    }
  });

  it("alat tidak menembus badan atau laptop", () => {
    expect(cariCelahTersempit(alat, ambilBagian(orang, "dada"))).toBeGreaterThan(0);
    expect(cariCelahTersempit(alat, laptop)).toBeGreaterThan(0);
  });
});
