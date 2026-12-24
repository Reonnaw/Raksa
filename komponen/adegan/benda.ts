import {
  CapsuleGeometry,
  CylinderGeometry,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
  type Object3D,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/** Warna benda 3D. Warna pasir #ecd2a0 sengaja tidak ada, karena hanya untuk target latihan. */
const WARNA_BENDA = {
  lantai: "#dbe7ee",
  karpet: "#c3d5e0",
  kayu: "#b98d66",
  kayuGelap: "#94694a",
  gelap: "#1f384b",
  logam: "#b9c9d4",
  terang: "#f4f8fa",
  kulit: "#c68e68",
  rambut: "#b7c0c6",
  baju: "#3b7196",
  celana: "#33495a",
  triplek: "#d0b088",
  catBiru: "#2e6388",
  busa: "#7fa3bb",
  busaPegangan: "#4b6b80",
} as const;

export type NamaBahan = keyof typeof WARNA_BENDA;

const daftarBahan = new Map<NamaBahan, MeshStandardMaterial>();

export function ambilBahan(nama: NamaBahan): MeshStandardMaterial {
  const tersedia = daftarBahan.get(nama);
  if (tersedia) return tersedia;

  const bahan = new MeshStandardMaterial({ color: WARNA_BENDA[nama], roughness: 0.75 });
  daftarBahan.set(nama, bahan);
  return bahan;
}

export function buatBenda(bentuk: BufferGeometry, bahan: NamaBahan): Mesh {
  const benda = new Mesh(bentuk, ambilBahan(bahan));
  benda.castShadow = true;
  benda.receiveShadow = true;
  return benda;
}

/** Mengembalikan bendanya lagi, supaya bisa dibuat dan diletakkan dalam satu baris. */
export function taruh<Benda extends Object3D>(benda: Benda, x: number, y: number, z: number): Benda {
  benda.position.set(x, y, z);
  return benda;
}

/** Semua ukuran benda dalam cm. */
export function buatBalok(
  [lebar, tinggi, dalam]: [number, number, number],
  bahan: NamaBahan,
  lengkung = Math.min(lebar, tinggi, dalam) * 0.35,
): Mesh {
  return buatBenda(new RoundedBoxGeometry(lebar, tinggi, dalam, 4, lengkung), bahan);
}

export function buatTabung(radius: number, tinggi: number, bahan: NamaBahan): Mesh {
  return buatBenda(new CylinderGeometry(radius, radius, tinggi, 40), bahan);
}

export function buatBola(radius: number, bahan: NamaBahan): Mesh {
  return buatBenda(new SphereGeometry(radius, 32, 24), bahan);
}

/** Cincin terbuka. Radius diukur sampai tengah tebalnya, busur dalam radian. */
export function buatCincin(radius: number, tebal: number, busur: number, bahan: NamaBahan): Mesh {
  return buatBenda(new TorusGeometry(radius, tebal, 12, 32, busur), bahan);
}

/** Panjang dihitung dari pusat bulatan ujung ke pusat bulatan ujung lainnya. */
export function buatKapsul(radius: number, panjang: number, bahan: NamaBahan): Mesh {
  return buatBenda(new CapsuleGeometry(radius, panjang, 8, 24), bahan);
}
