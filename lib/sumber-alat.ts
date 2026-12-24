import type { MqttClient } from "mqtt";
import { buatPemutarSampel } from "./pemutar-sampel";
import { bacaPesanAlat } from "./pesan-alat";
import type { SampelGerak } from "./profil-kecepatan";

export type StatusAlat = "belum-diatur" | "menyambung" | "menunggu-data" | "aktif" | "gagal";

export const TULISAN_STATUS_ALAT: Record<StatusAlat, string> = {
  "belum-diatur": "Alamat alat belum diisi di web ini. Pilih simulasi dulu di Pengaturan.",
  menyambung: "Menyambungkan ke alat. Tunggu sebentar.",
  "menunggu-data": "Belum ada data yang terbaca. Pastikan alat menyala dan tersambung ke Wi-Fi.",
  aktif: "Alat tersambung dan mengirim data.",
  gagal: "Sambungan ke alat ditolak. Periksa alamat, sandi, dan izin MQTT.",
};

const TOPIK_GERAK = "raksa/gerak";
/** Alat mengirim tiap 120 ms, jadi diam selama ini berarti terputus. */
const BATAS_DIAM_MS = 1500;
const SELANG_SAMBUNG_ULANG_MS = 2000;

type PenerimaAlat = {
  terimaSampel: (sampel: SampelGerak) => void;
  gantiStatus: (status: StatusAlat) => void;
  /** Data yang tadinya mengalir berhenti, atau jam alat mulai lagi dari awal. */
  saatPutus: () => void;
};

/** Mengembalikan fungsi untuk berhenti. */
export function mulaiSumberAlat({
  terimaSampel,
  gantiStatus,
  saatPutus,
}: PenerimaAlat): () => void {
  const pemutar = buatPemutarSampel(terimaSampel);
  let klien: MqttClient | null = null;
  let dihentikan = false;
  let aktif = false;
  let waktuTerakhir = -Infinity;
  let pewaktuDiam: ReturnType<typeof setTimeout> | undefined;

  const laporkan = (status: StatusAlat) => {
    if (!dihentikan) gantiStatus(status);
  };
  const akhiriAliran = () => {
    clearTimeout(pewaktuDiam);
    pemutar.kosongkan();
    waktuTerakhir = -Infinity;
    if (aktif && !dihentikan) saatPutus();
    aktif = false;
  };
  const terimaPesan = (teks: string) => {
    const sampel = bacaPesanAlat(teks);
    if (dihentikan || sampel.length === 0) return;

    if (sampel[0].waktu < waktuTerakhir) akhiriAliran();
    waktuTerakhir = sampel[sampel.length - 1].waktu;
    clearTimeout(pewaktuDiam);
    pewaktuDiam = setTimeout(() => {
      akhiriAliran();
      laporkan("menunggu-data");
    }, BATAS_DIAM_MS);
    if (!aktif) laporkan("aktif");
    aktif = true;
    pemutar.tambah(sampel, performance.now());
  };

  const sambungkan = async () => {
    const alamat = process.env.NEXT_PUBLIC_MQTT_URL;
    if (!alamat) return laporkan("belum-diatur");

    laporkan("menyambung");
    // Diunduh hanya saat alat dipakai, supaya mode simulasi tetap ringan.
    const { default: mqtt } = await import("mqtt");
    if (dihentikan) return;
    klien = mqtt.connect(alamat, {
      username: process.env.NEXT_PUBLIC_MQTT_USER,
      password: process.env.NEXT_PUBLIC_MQTT_PASS,
      reconnectPeriod: SELANG_SAMBUNG_ULANG_MS,
      resubscribe: false,
    });
    klien.on("connect", () => {
      klien?.subscribe(TOPIK_GERAK, (galat) => laporkan(galat ? "gagal" : "menunggu-data"));
    });
    klien.on("message", (_topik, isi) => terimaPesan(isi.toString()));
    klien.on("close", akhiriAliran);
    klien.on("reconnect", () => laporkan("menyambung"));
    klien.on("error", () => laporkan("gagal"));
  };
  sambungkan().catch(() => laporkan("gagal"));

  let bingkai = requestAnimationFrame(function putarBingkai(sekarang) {
    pemutar.putar(sekarang);
    bingkai = requestAnimationFrame(putarBingkai);
  });

  return () => {
    dihentikan = true;
    akhiriAliran();
    cancelAnimationFrame(bingkai);
    klien?.end(true);
  };
}
