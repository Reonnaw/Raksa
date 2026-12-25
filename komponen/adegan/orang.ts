import { Group, Mesh, Object3D, SphereGeometry, Vector3 } from "three";
import { ambilBahan, buatBalok, buatBola, buatKapsul } from "./benda";
import { buatLengan, PANJANG_LENGAN_MAKS_CM, rentangkan, type SisiBadan } from "./lengan";
import { LETAK_KURSI_CM, TINGGI_KURSI_CM, TINGGI_MEJA_CM } from "./ruang";
import { buatTanganMenggenggam, buatTanganRebah } from "./tangan";

const PINGGUL = new Vector3(0, TINGGI_KURSI_CM + 8, LETAK_KURSI_CM - 4);
/** Diukur dari pinggul, jadi ikut bergerak saat badan condong. */
const BAHU_KANAN = new Vector3(17, 40, 0);
const BAHU_KIRI = new Vector3(-17, 40, 0);
const TANGAN_KIRI = new Vector3(-43, TINGGI_MEJA_CM, -5);
/** Bahu bisa maju sejauh ini tanpa terlihat lepas. Selebihnya badan yang bergeser. */
const BAHU_MAJU_MAKS_CM = 7;

function buatKaki(sisi: SisiBadan): Mesh[] {
  const pangkal = new Vector3(sisi * 9, PINGGUL.y - 1, PINGGUL.z - 4);
  const lutut = new Vector3(sisi * 11, PINGGUL.y - 2, PINGGUL.z - 38);
  const tumit = new Vector3(sisi * 11, 7, PINGGUL.z - 36);
  const paha = buatKapsul(7.5, pangkal.distanceTo(lutut), "celana");
  const betis = buatKapsul(5.6, lutut.distanceTo(tumit), "celana");
  rentangkan(paha, pangkal, lutut);
  rentangkan(betis, lutut, tumit);
  const sepatu = buatBalok([10, 6.5, 20], "gelap", 3);
  sepatu.position.set(tumit.x, 3.6, tumit.z - 5);
  return [paha, betis, sepatu];
}

/** Rambut menutup ubun-ubun dan tengkuk, sedangkan dahi dan telinga tetap terlihat. */
function buatRambut(): Group {
  const rambut = new Group();
  const ubun = new Mesh(
    new SphereGeometry(13.3, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.47),
    ambilBahan("rambut"),
  );
  ubun.castShadow = true;
  ubun.rotation.x = 0.35;
  ubun.position.set(0, 0.8, 0.4);
  const tengkuk = buatBola(11.6, "rambut");
  tengkuk.scale.set(0.98, 0.86, 0.72);
  tengkuk.position.set(0, -1.6, 5);
  const sanggul = buatBola(5.2, "rambut");
  sanggul.position.set(0, 5.5, 14.5);
  rambut.add(ubun, tengkuk, sanggul);
  return rambut;
}

function buatKepala(): Group {
  const kepala = new Group();
  const wajah = buatBola(12.5, "kulit");
  wajah.scale.set(0.94, 1.02, 0.98);
  const hidung = buatBola(1.7, "kulit");
  hidung.position.set(0, -2.2, -12.6);
  kepala.add(wajah, hidung, buatRambut());

  for (const sisi of [1, -1]) {
    const telinga = buatBola(3, "kulit");
    telinga.scale.set(0.6, 1, 0.8);
    telinga.position.set(sisi * 12, -2, -1);
    const mata = buatBola(1.2, "gelap");
    mata.position.set(sisi * 4.6, 0.4, -11.5);
    kepala.add(telinga, mata);
  }
  return kepala;
}

/** Badan di atas pinggul. Berputar di pinggul saat condong. */
function buatBadan() {
  const badan = new Group();
  badan.position.copy(PINGGUL);
  const dada = buatBalok([33, 44, 21], "baju", 9.5);
  dada.name = "dada";
  dada.position.y = 22;
  const leher = buatKapsul(4.6, 6, "kulit");
  leher.position.y = 47;
  const kepala = buatKepala();
  kepala.position.set(0, 62, -2);
  // Menoleh sedikit ke laptop di kiri alat.
  kepala.rotation.set(0.12, 0.12, 0);
  // Hanya penanda, tempat label sudut badan menempel.
  const punggung = new Object3D();
  punggung.position.set(0, 29, 10.5);
  badan.add(dada, leher, kepala, punggung);
  return { badan, punggung };
}

export function buatOrang() {
  const orang = new Group();
  const { badan, punggung } = buatBadan();
  const kanan = buatLengan("lengan kanan", 1, buatTanganMenggenggam());
  const kiri = buatLengan("lengan kiri", -1, buatTanganRebah());
  orang.add(badan, kanan.lengan, kiri.lengan, ...buatKaki(1), ...buatKaki(-1));

  /**
   * Sudut badan dalam derajat. Positif berarti condong ke meja.
   * Mengembalikan arah lengan bawah kanan, yang diikuti kereta alat.
   */
  const gerakkan = (tanganKanan: Vector3, sudutBadan: number): number => {
    badan.rotation.x = (-sudutBadan * Math.PI) / 180;
    badan.position.copy(PINGGUL);
    const jauhTangan = badan.localToWorld(BAHU_KANAN.clone()).distanceTo(tanganKanan);
    badan.position.z -= Math.max(0, jauhTangan - PANJANG_LENGAN_MAKS_CM - BAHU_MAJU_MAKS_CM);
    badan.updateMatrixWorld();
    kiri.jangkau(badan.localToWorld(BAHU_KIRI.clone()), TANGAN_KIRI);
    return kanan.jangkau(badan.localToWorld(BAHU_KANAN.clone()), tanganKanan);
  };
  return { orang, gerakkan, punggung };
}
