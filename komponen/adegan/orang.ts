import { Group, Mesh, SphereGeometry, Vector3 } from "three";
import { ambilBahan, buatBalok, buatBola, buatKapsul } from "./benda";
import { TINGGI_KURSI_CM, TINGGI_MEJA_CM } from "./ruang";

const PINGGUL = new Vector3(0, TINGGI_KURSI_CM + 8, 20);
/** Diukur dari pinggul, jadi ikut bergerak saat badan condong. */
const BAHU_KANAN = new Vector3(17, 40, 0);
const BAHU_KIRI = new Vector3(-17, 40, 0);
const PANJANG_LENGAN_ATAS_CM = 28;
const PANJANG_LENGAN_BAWAH_CM = 27;
const TELAPAK_KIRI = new Vector3(-25, TINGGI_MEJA_CM + 3, -4);
/** Siku jatuh ke bawah dan sedikit ke luar badan. */
const ARAH_SIKU_KANAN = new Vector3(0.75, -1, 0.35);
const ARAH_SIKU_KIRI = new Vector3(-0.75, -1, 0.35);
const SUMBU_KAPSUL = new Vector3(0, 1, 0);

/** Mencari letak siku dari bahu, tangan, dan panjang dua ruas lengan. */
function cariSiku(bahu: Vector3, tangan: Vector3, arahSiku: Vector3): Vector3 {
  const lurus = tangan.clone().sub(bahu);
  const jarak = Math.min(lurus.length(), PANJANG_LENGAN_ATAS_CM + PANJANG_LENGAN_BAWAH_CM - 0.1);
  lurus.normalize();
  const sampaiSiku =
    (PANJANG_LENGAN_ATAS_CM ** 2 - PANJANG_LENGAN_BAWAH_CM ** 2 + jarak ** 2) / (2 * jarak);
  const tekukan = Math.sqrt(Math.max(0, PANJANG_LENGAN_ATAS_CM ** 2 - sampaiSiku ** 2));
  const keluar = arahSiku.clone().projectOnPlane(lurus).normalize();

  return bahu.clone().addScaledVector(lurus, sampaiSiku).addScaledVector(keluar, tekukan);
}

function rentangkan(ruas: Mesh, dari: Vector3, ke: Vector3) {
  ruas.position.lerpVectors(dari, ke, 0.5);
  ruas.quaternion.setFromUnitVectors(SUMBU_KAPSUL, ke.clone().sub(dari).normalize());
}

function buatLengan(arahSiku: Vector3) {
  const lengan = new Group();
  const atas = buatKapsul(5, PANJANG_LENGAN_ATAS_CM, "baju");
  const bawah = buatKapsul(3.7, PANJANG_LENGAN_BAWAH_CM, "kulit");
  const manset = buatKapsul(4.6, 7, "baju");
  const telapak = buatBola(4.8, "kulit");
  lengan.add(atas, bawah, manset, telapak);

  const jangkau = (bahu: Vector3, tangan: Vector3) => {
    const siku = cariSiku(bahu, tangan, arahSiku);
    rentangkan(atas, bahu, siku);
    rentangkan(bawah, siku, tangan);
    rentangkan(manset, siku, siku.clone().lerp(tangan, 0.35));
    telapak.position.copy(tangan);
  };
  return { lengan, jangkau };
}

function buatKaki(sisi: 1 | -1): Mesh[] {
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
  dada.position.y = 22;
  const leher = buatKapsul(4.6, 6, "kulit");
  leher.position.y = 47;
  const kepala = buatKepala();
  kepala.position.set(0, 62, -2);
  kepala.rotation.set(0.12, -0.12, 0);

  const sabuk = buatBalok([34.2, 4, 22.2], "gelap", 1.9);
  sabuk.position.y = 29;
  const sensorBadan = buatBalok([9, 7, 3.4], "terang", 1.2);
  sensorBadan.position.set(0, 29, 12.2);
  badan.add(dada, leher, kepala, sabuk, sensorBadan);
  return { badan, sensorBadan };
}

export function buatOrang() {
  const orang = new Group();
  const { badan, sensorBadan } = buatBadan();
  const kanan = buatLengan(ARAH_SIKU_KANAN);
  const kiri = buatLengan(ARAH_SIKU_KIRI);
  orang.add(badan, kanan.lengan, kiri.lengan, ...buatKaki(1), ...buatKaki(-1));

  /** Sudut badan dalam derajat. Positif berarti condong ke meja. */
  const gerakkan = (tanganKanan: Vector3, sudutBadan: number) => {
    badan.rotation.x = (-sudutBadan * Math.PI) / 180;
    badan.updateMatrixWorld();
    kanan.jangkau(badan.localToWorld(BAHU_KANAN.clone()), tanganKanan);
    kiri.jangkau(badan.localToWorld(BAHU_KIRI.clone()), TELAPAK_KIRI);
  };
  return { orang, gerakkan, sensorBadan };
}
