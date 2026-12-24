import { Group, Vector3 } from "three";
import { TINGGI_BUSA_PALUNG_CM, TINGGI_GENGGAMAN_CM } from "./alat";
import { buatBalok, buatBola, buatCincin, buatKapsul } from "./benda";
import { RADIUS_PEGANGAN_CM } from "./keretaAlat";
import { TINGGI_MEJA_CM } from "./ruang";

export type Tangan = {
  /** Sumbu z positif mengarah ke siku. */
  tangan: Group;
  /** Tempat lengan bawah menyambung, diukur dari titik asal tangan. */
  pergelangan: Vector3;
  /** Siku tidak turun lebih rendah dari ini, diukur dari lantai. */
  tinggiSikuMin: number;
};

export const RADIUS_LENGAN_BAWAH_CM = 3.2;

const RADIUS_JARI_CM = 0.95;
/** Kulit tidak persis menempel, supaya permukaannya tidak saling menembus. */
const CELAH_GENGGAMAN_CM = 0.1;
const RADIUS_LINGKAR_JARI_CM = RADIUS_PEGANGAN_CM + CELAH_GENGGAMAN_CM + RADIUS_JARI_CM;
const TINGGI_EMPAT_JARI_CM = [-3.4, -1.5, 0.4, 2.3];
const TINGGI_JEMPOL_CM = 3.4;
/** Lengan bawah berbaring di palung, sedikit terangkat supaya tidak menembus sisinya. */
const CELAH_PALUNG_CM = 0.6;
const BUSUR_JARI_RADIAN = Math.PI * 1.25;
const BUSUR_JEMPOL_RADIAN = Math.PI * 0.95;

/** Jari melingkar di depan pegangan, sedangkan jempol melingkar di belakangnya. */
function buatJariMelingkar(tinggi: number, busur: number, arah: "depan" | "belakang"): Group {
  const jari = new Group();
  const ujung = buatBola(RADIUS_JARI_CM, "kulit");
  ujung.position.set(
    RADIUS_LINGKAR_JARI_CM * Math.cos(busur),
    RADIUS_LINGKAR_JARI_CM * Math.sin(busur),
    0,
  );
  jari.add(buatCincin(RADIUS_LINGKAR_JARI_CM, RADIUS_JARI_CM, busur, "kulit"), ujung);
  jari.rotation.x = arah === "depan" ? -Math.PI / 2 : Math.PI / 2;
  jari.position.y = tinggi;
  return jari;
}

/** Tangan kanan yang menggenggam pegangan tegak. Sumbu pegangan ada di titik asal. */
export function buatTanganMenggenggam(): Tangan {
  const tangan = new Group();
  const genggaman = new Group();
  // Pangkal telapak menyerong ke tengah supaya bertemu pergelangan di belakang pegangan.
  genggaman.rotation.y = -0.55;
  tangan.add(genggaman);
  const tebalTelapak = 3.2;
  const telapak = buatBalok([tebalTelapak, 8.7, 6.4], "kulit", 1.5);
  telapak.position.set(RADIUS_PEGANGAN_CM + CELAH_GENGGAMAN_CM + tebalTelapak / 2, 0, 1);
  genggaman.add(
    telapak,
    ...TINGGI_EMPAT_JARI_CM.map((tinggi) => buatJariMelingkar(tinggi, BUSUR_JARI_RADIAN, "depan")),
    buatJariMelingkar(TINGGI_JEMPOL_CM, BUSUR_JEMPOL_RADIAN, "belakang"),
  );
  const sumbuLengan = TINGGI_BUSA_PALUNG_CM + RADIUS_LENGAN_BAWAH_CM + CELAH_PALUNG_CM;
  return {
    tangan,
    pergelangan: new Vector3(0.3, sumbuLengan - TINGGI_GENGGAMAN_CM, 8),
    tinggiSikuMin: sumbuLengan,
  };
}

/** Tangan kiri yang beristirahat di atas meja, telapak menghadap ke bawah. */
export function buatTanganRebah(): Tangan {
  const tangan = new Group();
  const telapak = buatBalok([7.6, 2.6, 8], "kulit", 1.2);
  tangan.add(telapak);
  for (const x of [-2.8, -0.95, 0.95, 2.8]) {
    const jari = buatKapsul(RADIUS_JARI_CM, 4.5, "kulit");
    jari.rotation.x = Math.PI / 2;
    jari.position.set(x, -0.2, -5.5);
    tangan.add(jari);
  }
  const jempol = buatKapsul(RADIUS_JARI_CM, 3.5, "kulit");
  jempol.rotation.set(Math.PI / 2, 0, -0.6);
  jempol.position.set(4.4, -0.2, -1);
  tangan.add(jempol);
  return {
    tangan,
    pergelangan: new Vector3(0, 2.2, 6),
    // Supaya lengan baju tidak masuk ke daun meja.
    tinggiSikuMin: TINGGI_MEJA_CM + 6.5,
  };
}
