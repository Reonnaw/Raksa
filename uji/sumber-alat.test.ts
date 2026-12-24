import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mulaiSumberAlat, type StatusAlat } from "../lib/sumber-alat";

const palsu = vi.hoisted(() => ({ connect: vi.fn() }));
vi.mock("mqtt", () => ({ default: palsu }));

class KlienPalsu extends EventEmitter {
  end = vi.fn();
  galatSubscribe: Error | null = null;
  subscribe = vi.fn((_topik: string, selesai: (galat: Error | null) => void) =>
    selesai(this.galatSubscribe),
  );
  kirim(mulai: number) {
    const data = [0, 20].map((geser) => ({
      joint_1: -90,
      joint_2: 0,
      trunk_angle: null,
      timestamp: mulai + geser,
    }));
    this.emit("message", "raksa/gerak", Buffer.from(JSON.stringify(data)));
  }
}

async function siapkanSumber() {
  const klien = new KlienPalsu();
  palsu.connect.mockReturnValue(klien);
  const status: StatusAlat[] = [];
  const waktu: number[] = [];
  const saatPutus = vi.fn();
  const berhenti = mulaiSumberAlat({
    terimaSampel: (sampel) => waktu.push(sampel.waktu),
    gantiStatus: (baru) => status.push(baru),
    saatPutus,
  });
  await vi.dynamicImportSettled();
  return { klien, status, waktu, saatPutus, berhenti };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("NEXT_PUBLIC_MQTT_URL", "wss://contoh:8084/mqtt");
  vi.stubGlobal("requestAnimationFrame", (panggil: FrameRequestCallback) =>
    setTimeout(() => panggil(performance.now()), 16),
  );
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  palsu.connect.mockReset();
});

describe("mulaiSumberAlat", () => {
  it("menyambung, berlangganan, lalu meneruskan sampel", async () => {
    const { klien, status, waktu } = await siapkanSumber();
    klien.emit("connect");
    klien.kirim(5000);
    vi.advanceTimersByTime(50);

    expect(klien.subscribe).toHaveBeenCalledWith("raksa/gerak", expect.any(Function));
    expect(status).toEqual(["menyambung", "menunggu-data", "aktif"]);
    expect(waktu).toEqual([5000, 5020]);
  });

  it("melapor putus sekali saat data berhenti", async () => {
    const { klien, status, saatPutus } = await siapkanSumber();
    klien.emit("connect");
    klien.kirim(5000);
    vi.advanceTimersByTime(1400);
    expect(saatPutus).not.toHaveBeenCalled();

    vi.advanceTimersByTime(200);
    klien.emit("close");
    expect(saatPutus).toHaveBeenCalledTimes(1);
    expect(status.at(-1)).toBe("menunggu-data");
  });

  it("melapor putus saat jam alat mulai dari awal, lalu tetap menerima data", async () => {
    const { klien, waktu, saatPutus } = await siapkanSumber();
    klien.emit("connect");
    klien.kirim(5000);
    vi.advanceTimersByTime(50);
    klien.kirim(100);
    vi.advanceTimersByTime(50);

    expect(saatPutus).toHaveBeenCalledTimes(1);
    expect(waktu).toEqual([5000, 5020, 100, 120]);
  });

  it("melapor gagal saat izin berlangganan ditolak", async () => {
    const { klien, status } = await siapkanSumber();
    klien.galatSubscribe = new Error("ditolak");
    klien.emit("connect");
    expect(status.at(-1)).toBe("gagal");
  });

  it("melapor gagal saat alamat broker tidak sah", async () => {
    palsu.connect.mockImplementation(() => {
      throw new Error("alamat salah");
    });
    const status: StatusAlat[] = [];
    mulaiSumberAlat({
      terimaSampel: vi.fn(),
      gantiStatus: (baru) => status.push(baru),
      saatPutus: vi.fn(),
    });
    await vi.dynamicImportSettled();
    expect(status).toEqual(["menyambung", "gagal"]);
  });

  it("tidak menyambung tanpa alamat broker", async () => {
    vi.stubEnv("NEXT_PUBLIC_MQTT_URL", "");
    const { status } = await siapkanSumber();
    expect(status).toEqual(["belum-diatur"]);
    expect(palsu.connect).not.toHaveBeenCalled();
  });

  it("diam sepenuhnya setelah dihentikan", async () => {
    const { klien, status, waktu, saatPutus, berhenti } = await siapkanSumber();
    klien.emit("connect");
    klien.kirim(5000);
    const jumlahStatus = status.length;
    berhenti();
    klien.emit("close");
    klien.kirim(5040);
    vi.advanceTimersByTime(3000);

    expect(klien.end).toHaveBeenCalledWith(true);
    expect(waktu).toEqual([5000]);
    expect(status).toHaveLength(jumlahStatus);
    expect(saatPutus).not.toHaveBeenCalled();
  });
});
