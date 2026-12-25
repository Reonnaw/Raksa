import {
  Box3,
  CapsuleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  MathUtils,
  Mesh,
  Texture,
  Vector3,
  type BufferGeometry,
  type Object3D,
  type Vector2,
} from "three";
import { describe, expect, it } from "vitest";
import { buatAlat, letakkanDiMeja, TINGGI_GENGGAMAN_CM } from "../komponen/adegan/alat";
import { JANGKAUAN_CONTOH_CM } from "../komponen/adegan/gerakContoh";
import { buatOrang } from "../komponen/adegan/orang";
import { buatLaptop, buatMeja } from "../komponen/adegan/ruang";
import { LUAS_KIPAS_RADIAN } from "../lib/bidang";
import { JANGKAUAN_MAKS_CM } from "../lib/kalibrasi";
import { TITIK_AWAL_CM } from "../lib/level";
import { hitungSudutSendi, type Titik } from "../lib/posisi";
import { SUDUT_BADAN_CONDONG_DERAJAT, SUDUT_DUDUK_TEGAK_DERAJAT } from "../lib/sumber-simulasi";

const LANGKAH = [0, 0.25, 0.5, 0.75, 1];

/** Titik di seluruh kipas pada jarak-jarak itu. */
const buatDaftarTitik = (daftarJarak: number[], daftarMiring = LANGKAH): Titik[] =>
  daftarJarak.flatMap((jarak) =>
    daftarMiring.map((miring) => {
      const arah = (2 * miring - 1) * LUAS_KIPAS_RADIAN;
      return {
        x: TITIK_AWAL_CM.x + jarak * Math.sin(arah),
        y: TITIK_AWAL_CM.y + jarak * Math.cos(arah),
      };
    }),
  );
/** Yang dipakai contoh gerak. Lebih jauh dari ini, batang dan kereta alat bisa mentok. */
const TITIK_CONTOH = buatDaftarTitik(LANGKAH.map((jauh) => jauh * JANGKAUAN_CONTOH_CM));
/**
 * Sampai jangkauan terjauh yang diterima kalibrasi.
 * Lurus ke depan berhenti di 25 cm, karena setelah itu batang alat mentok di dudukannya.
 */
const SEMUA_TITIK = [
  ...TITIK_CONTOH,
  ...buatDaftarTitik([20, 25]),
  ...buatDaftarTitik([30, JANGKAUAN_MAKS_CM], [0, 0.25, 0.75, 1]),
];

function kumpulkanMesh(induk: Object3D): Mesh[] {
  const daftar: Mesh[] = [];
  // Induknya ikut dihitung, karena batang 2 menempel di batang 1 yang berputar.
  induk.updateWorldMatrix(true, true);
  induk.traverse((benda) => {
    if (benda instanceof Mesh) daftar.push(benda);
  });
  return daftar;
}

function ambilKotak(geometry: BufferGeometry): Box3 {
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  return geometry.boundingBox ?? new Box3();
}

const tepiTersimpan = new WeakMap<ExtrudeGeometry, Vector2[][]>();

/** Garis tepi potongan triplek beserta lubang-lubangnya. */
function ambilTepi(geometry: ExtrudeGeometry): Vector2[][] {
  const tersimpan = tepiTersimpan.get(geometry);
  if (tersimpan) return tersimpan;
  const tepi = [geometry.parameters.shapes].flat().flatMap((denah) => {
    const { shape, holes } = denah.extractPoints(geometry.parameters.options.curveSegments ?? 12);
    return [shape, ...holes];
  });
  tepiTersimpan.set(geometry, tepi);
  return tepi;
}

/** Titik wakil sebuah benda beserta tebal bulat di sekelilingnya. */
function ambilTitikWakil({ geometry, matrixWorld }: Mesh): { titik: Vector3; tebal: number }[] {
  if (geometry instanceof CapsuleGeometry || geometry instanceof CylinderGeometry) {
    const { height } = geometry.parameters;
    const [bawah, atas] =
      geometry instanceof CapsuleGeometry
        ? [geometry.parameters.radius, geometry.parameters.radius]
        : [geometry.parameters.radiusBottom, geometry.parameters.radiusTop];
    return Array.from({ length: 31 }, (_, i) => ({
      titik: new Vector3(0, (i / 30 - 0.5) * height, 0).applyMatrix4(matrixWorld),
      tebal: MathUtils.lerp(bawah, atas, i / 30),
    }));
  }
  if (geometry instanceof ExtrudeGeometry) {
    const { min, max } = ambilKotak(geometry);
    // Sisinya diukur di beberapa tinggi, karena yang menembus bisa saja bagian tengahnya.
    return LANGKAH.flatMap((bagian) =>
      ambilTepi(geometry).flatMap((tepi) =>
        tepi.map(({ x, y }) => ({
          titik: new Vector3(x, y, MathUtils.lerp(min.z, max.z, bagian)).applyMatrix4(matrixWorld),
          tebal: 0,
        })),
      ),
    );
  }
  const letak = geometry.getAttribute("position");
  return Array.from({ length: letak.count }, (_, i) => ({
    titik: new Vector3().fromBufferAttribute(letak, i).applyMatrix4(matrixWorld),
    tebal: 0,
  }));
}

/** Jarak mendatar ke denah potongan triplek, nol jika titiknya ada di atas denah itu. */
function ukurJarakKeDenah(x: number, y: number, daftarTepi: Vector2[][]): number {
  let diDalam = false;
  let terdekat = Infinity;
  for (const tepi of daftarTepi) {
    tepi.forEach((a, urutan) => {
      const b = tepi[(urutan + 1) % tepi.length];
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      if (a.y > y !== b.y > y && x < a.x + (dx * (y - a.y)) / dy) diDalam = !diDalam;
      const bagian = ((x - a.x) * dx + (y - a.y) * dy) / (dx ** 2 + dy ** 2 || 1);
      const t = Math.min(1, Math.max(0, bagian));
      terdekat = Math.min(terdekat, Math.hypot(a.x + t * dx - x, a.y + t * dy - y));
    });
  }
  return diDalam ? 0 : terdekat;
}

/**
 * Jarak ke permukaan benda, nol jika titiknya ada di dalam.
 * Selain tabung dan pelat dihitung sebagai kotak.
 */
function ukurJarak(titik: Vector3, geometry: BufferGeometry): number {
  const { x, y, z } = titik;
  if (geometry instanceof ExtrudeGeometry) {
    const { min, max } = ambilKotak(geometry);
    const keAtasAtauBawah = Math.max(0, min.z - z, z - max.z);
    return Math.hypot(ukurJarakKeDenah(x, y, ambilTepi(geometry)), keAtasAtauBawah);
  }
  if (geometry instanceof CylinderGeometry) {
    const { radiusTop, height } = geometry.parameters;
    return Math.hypot(
      Math.max(0, Math.hypot(x, z) - radiusTop),
      Math.max(0, Math.abs(y) - height / 2),
    );
  }
  return ambilKotak(geometry).distanceToPoint(titik);
}

function ambilKotakDunia({ geometry, matrixWorld }: Mesh): Box3 {
  return ambilKotak(geometry).clone().applyMatrix4(matrixWorld);
}

/** Celah tersempit dalam cm. Nol atau negatif berarti ada yang tembus. */
function hitungCelah(benda: Object3D, rintangan: Object3D): number {
  const daftarBenda = kumpulkanMesh(benda);
  let tersempit = Infinity;
  for (const penghalang of kumpulkanMesh(rintangan)) {
    const keLokal = penghalang.matrixWorld.clone().invert();
    const kotakLokal = ambilKotak(penghalang.geometry);
    for (const mesh of daftarBenda) {
      // Kotak pembungkus selalu lebih dekat dari bendanya, jadi yang jauh cukup dilewati.
      const sekitar = ambilKotakDunia(penghalang).expandByScalar(tersempit);
      if (!sekitar.intersectsBox(ambilKotakDunia(mesh))) continue;
      for (const { titik, tebal } of ambilTitikWakil(mesh)) {
        titik.applyMatrix4(keLokal);
        if (kotakLokal.distanceToPoint(titik) - tebal >= tersempit) continue;
        tersempit = Math.min(tersempit, ukurJarak(titik, penghalang.geometry) - tebal);
      }
    }
  }
  return tersempit;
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

  const ukurTiapTitik = (daftarTitik: Titik[], ukur: () => number) =>
    daftarTitik.map((titik) => {
      const letakTangan = letakkanDiMeja(titik, TINGGI_GENGGAMAN_CM);
      gerakkanAlat(hitungSudutSendi(titik), gerakkanOrang(letakTangan, sudutBadan));
      return ukur();
    });
  const cariCelahTersempit = (benda: Object3D, rintangan: Object3D, daftarTitik = SEMUA_TITIK) =>
    Math.min(...ukurTiapTitik(daftarTitik, () => hitungCelah(benda, rintangan)));

  it("lengan kanan tidak putus di siku", () => {
    const celahSiku = ukurTiapTitik(SEMUA_TITIK, () => {
      const [atas, bawah] = kumpulkanMesh(ambilBagian(orang, "lengan kanan")).map(ambilTitikWakil);
      return atas[atas.length - 1].titik.distanceTo(bawah[0].titik);
    });
    expect(Math.max(...celahSiku)).toBeLessThan(0.1);
  });

  it.each(["lengan kanan", "lengan kiri"])("%s tidak menembus alat, meja, atau laptop", (nama) => {
    const lengan = ambilBagian(orang, nama);
    for (const rintangan of [alat, meja, laptop]) {
      expect(cariCelahTersempit(lengan, rintangan)).toBeGreaterThan(0);
    }
  });

  it.each([
    ["kereta", "batang 2"],
    ["batang 2", "dudukan"],
  ])("%s tidak menembus %s", (nama, namaRintangan) => {
    const [bagian, rintangan] = [ambilBagian(alat, nama), ambilBagian(alat, namaRintangan)];
    expect(cariCelahTersempit(bagian, rintangan, TITIK_CONTOH)).toBeGreaterThan(0);
  });

  it("badan tidak menembus meja", () => {
    expect(cariCelahTersempit(ambilBagian(orang, "dada"), meja)).toBeGreaterThan(0);
  });

  it("alat tidak menembus badan atau laptop", () => {
    expect(cariCelahTersempit(alat, ambilBagian(orang, "dada"))).toBeGreaterThan(0);
    // Dibalik, karena sisi papan alat hanya punya titik di ujungnya, sedangkan laptop di tengahnya.
    expect(cariCelahTersempit(laptop, alat)).toBeGreaterThan(0);
  });
});
