import { Group, MathUtils, Shape, type Mesh } from "three";
import { PANJANG_BATANG_1_CM, PANJANG_BATANG_2_CM } from "@/lib/posisi";
import { buatBola, taruh } from "./benda";
import { buatCakram, buatDenah, buatDenahBusur, buatPelat } from "./pelat";

const TEBAL_BATANG_CM = 1.2;
const SETENGAH_PINGGANG_CM = 3;
const RADIUS_SENDI_CM = 3.6;
/** Tinggi tiap lapis tabung sendi dari permukaan batang. */
const LETAK_CINCIN_CM = [1.2, 2.4, 3.6, 5.2];
const LETAK_SEKRUP_DERAJAT = [0, 120, 240];

/** Ujung batang yang melebar dari pinggang ke lingkaran di sekeliling porosnya. */
type Ujung = { poros: number; radius: number; pinggang: number };

/** Batang mendatar dengan dua ujung bundar. Ujung kiri ditulis lebih dulu. */
function buatDenahBatang(kiri: Ujung, kanan: Ujung): Shape {
  const cariSudutSinggung = ({ poros, radius, pinggang }: Ujung) =>
    Math.PI / 2 +
    Math.asin((radius - SETENGAH_PINGGANG_CM) / Math.max(1, Math.abs(poros - pinggang)));
  const sudutKanan = cariSudutSinggung(kanan);
  const sudutKiri = Math.PI - cariSudutSinggung(kiri);

  const denah = new Shape();
  denah.moveTo(kiri.pinggang, -SETENGAH_PINGGANG_CM);
  denah.lineTo(kanan.pinggang, -SETENGAH_PINGGANG_CM);
  denah.absarc(kanan.poros, 0, kanan.radius, -sudutKanan, sudutKanan);
  denah.lineTo(kanan.pinggang, SETENGAH_PINGGANG_CM);
  denah.lineTo(kiri.pinggang, SETENGAH_PINGGANG_CM);
  denah.absarc(kiri.poros, 0, kiri.radius, sudutKiri, 2 * Math.PI - sudutKiri);
  return denah;
}

/** Cakram bearing, empat cincin, pelat potensiometer, dan tutup biru yang ditumpuk. */
function buatTabungSendi() {
  const tabung = new Group();
  const celahKabel = MathUtils.radToDeg(Math.asin(0.5 / RADIUS_SENDI_CM));
  const cincin = buatPelat(
    buatDenahBusur(RADIUS_SENDI_CM, 2.2, celahKabel - 180, 180 - celahKabel),
    1.2,
    "triplek",
  );
  const sekrup = buatCakram(0.34, 0.1, "logam", 0.02);
  const tutup = buatCakram(RADIUS_SENDI_CM, 0.4, "catBiru");
  tabung.add(
    buatCakram(RADIUS_SENDI_CM, 1.2, "triplek"),
    ...LETAK_CINCIN_CM.map((tinggi) => taruh(cincin.clone(), 0, 0, tinggi)),
    taruh(buatCakram(RADIUS_SENDI_CM, 0.4, "triplek"), 0, 0, 4.8),
    taruh(buatCakram(0.95, 3.6, "logam"), 0, 0, 1.2),
    taruh(tutup, 0, 0, 6.4),
    ...LETAK_SEKRUP_DERAJAT.map((derajat) => {
      const arah = MathUtils.degToRad(derajat);
      return taruh(sekrup.clone(), 2.9 * Math.cos(arah), 2.9 * Math.sin(arah), 6.75);
    }),
  );
  return { tabung, tutup };
}

/** Roda bebas supaya batang tidak menggantung. Bolanya menyentuh papan di z = 0. */
export function buatRodaBola(tinggi: number): Mesh[] {
  const rumah = buatCakram(1.1, tinggi - 0.7, "logam");
  return [taruh(buatBola(0.75, "logam"), 0, 0, 0.75), taruh(rumah, 0, 0, 0.7)];
}

/** Titik asalnya di poros pangkal, memanjang ke sumbu x sampai siku alat. */
export function buatBatang1() {
  const batang = new Group();
  const denah = buatDenahBatang(
    { poros: 0, radius: 4.5, pinggang: 7 },
    { poros: PANJANG_BATANG_1_CM, radius: 4.8, pinggang: PANJANG_BATANG_1_CM - 12 },
  );
  const pangkal = buatTabungSendi();
  const siku = buatTabungSendi();
  const kepalaBaut = buatDenah(
    Array.from({ length: 6 }, (_, sisi) => {
      const arah = (sisi * Math.PI) / 3;
      return [0.75 * Math.cos(arah), 0.75 * Math.sin(arah)];
    }),
  );
  batang.add(
    buatPelat(denah, TEBAL_BATANG_CM, "triplek", 0.2),
    taruh(pangkal.tabung, 0, 0, TEBAL_BATANG_CM),
    taruh(siku.tabung, PANJANG_BATANG_1_CM, 0, TEBAL_BATANG_CM),
    taruh(buatPelat(kepalaBaut, 0.5, "logam", 0.05), 6, 0, TEBAL_BATANG_CM),
  );
  return { batang, tutupPangkal: pangkal.tutup, tutupSiku: siku.tutup };
}

/** Titik asalnya di siku alat, memanjang ke sumbu x sampai lewat poros pegangan. */
export function buatBatang2(tinggiDariPapan: number): Group {
  const batang = new Group();
  const ujung = PANJANG_BATANG_2_CM + 2.4;
  const denah = buatDenahBatang(
    { poros: 0, radius: 4.8, pinggang: 12 },
    { poros: ujung, radius: SETENGAH_PINGGANG_CM, pinggang: ujung - 1 },
  );
  const papan = buatPelat(denah, TEBAL_BATANG_CM, "triplek", 0.2);
  papan.name = "batang 2";
  batang.add(papan);
  for (const x of [4.5, PANJANG_BATANG_2_CM - 4.5, PANJANG_BATANG_2_CM + 3.6]) {
    const roda = new Group().add(...buatRodaBola(tinggiDariPapan));
    batang.add(taruh(roda, x, 0, -tinggiDariPapan));
  }
  return batang;
}
