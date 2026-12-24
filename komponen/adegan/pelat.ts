import { ExtrudeGeometry, MathUtils, Shape, Vector2, type Mesh } from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { buatBenda, type NamaBahan } from "./benda";

/** Lengkung dimulai sejauh ini dari sudutnya. Tanpa angka ini sudutnya lancip. */
type Sudut = [x: number, y: number, lengkung?: number];

/** Tepi yang bersudut lebih tajam dari ini tetap terlihat tegas. */
const SUDUT_TEPI_TEGAS = Math.PI / 6;

/** Segi banyak dengan sudut tumpul. Sudutnya ditulis berlawanan arah jarum jam. */
export function buatDenah(daftarSudut: Sudut[]): Shape {
  const daftarTitik = daftarSudut.map(([x, y]) => new Vector2(x, y));
  const denah = new Shape();
  daftarSudut.forEach(([x, y, lengkung = 0], urutan) => {
    const sudut = daftarTitik[urutan];
    const geserKe = (tetangga: Vector2) =>
      tetangga.clone().sub(sudut).setLength(lengkung).add(sudut);
    const masuk = geserKe(daftarTitik.at(urutan - 1) ?? sudut);
    const keluar = geserKe(daftarTitik[(urutan + 1) % daftarTitik.length]);
    if (urutan === 0) denah.moveTo(masuk.x, masuk.y);
    else denah.lineTo(masuk.x, masuk.y);
    if (lengkung > 0) denah.quadraticCurveTo(x, y, keluar.x, keluar.y);
  });
  return denah;
}

/** Persegi dengan pusat di x yang diberikan dan y nol. */
export function buatDenahPersegi(lebar: number, tinggi: number, lengkung = 0, pusatX = 0): Shape {
  const [kiri, kanan, atas] = [pusatX - lebar / 2, pusatX + lebar / 2, tinggi / 2];
  return buatDenah([
    [kiri, -atas, lengkung],
    [kanan, -atas, lengkung],
    [kanan, atas, lengkung],
    [kiri, atas, lengkung],
  ]);
}

/** Pita melengkung dengan pusat di titik asal. Sudut dalam derajat, berlawanan arah jarum jam. */
export function buatDenahBusur(luar: number, dalam: number, dari: number, sampai: number): Shape {
  const mulai = MathUtils.degToRad(dari);
  const akhir = MathUtils.degToRad(sampai);
  return new Shape().absarc(0, 0, luar, mulai, akhir).absarc(0, 0, dalam, akhir, mulai, true);
}

/** Bentuk datar yang ditebalkan ke arah z, seperti potongan triplek. Sisi bawahnya di z = 0. */
export function buatPelat(denah: Shape, tebal: number, bahan: NamaBahan, tumpul = 0.1): Mesh {
  const bentuk = new ExtrudeGeometry(denah, {
    depth: tebal - 2 * tumpul,
    bevelThickness: tumpul,
    bevelSize: tumpul,
    bevelOffset: -tumpul,
    bevelSegments: 1,
    curveSegments: 16,
  }).translate(0, 0, tumpul);
  return buatBenda(toCreasedNormals(bentuk, SUDUT_TEPI_TEGAS), bahan);
}

export function buatCakram(radius: number, tebal: number, bahan: NamaBahan, tumpul?: number): Mesh {
  return buatPelat(new Shape().absarc(0, 0, radius, 0, 2 * Math.PI), tebal, bahan, tumpul);
}
