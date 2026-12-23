import {
  DirectionalLight,
  HemisphereLight,
  OrthographicCamera,
  PCFShadowMap,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";

/** Arah kamera dalam derajat. Azimut 0 dari belakang pengguna, 90 dari kanannya. */
export type SudutPandang = {
  pusat: [number, number, number];
  azimut: number;
  elevasi: number;
  /** Bagian adegan yang harus muat di layar, dalam cm. */
  lebarCm: number;
  tinggiCm: number;
};

const RADIAN_PER_DERAJAT = Math.PI / 180;
const JARAK_KAMERA_CM = 400;
const KERAPATAN_MAKS = 2;
const BATAS_BAYANGAN_CM = 130;

function buatCahaya() {
  const langit = new HemisphereLight("#ffffff", "#b9cbd7", 1.75);
  const matahari = new DirectionalLight("#fff8f0", 1.9);
  matahari.position.set(120, 210, 30);
  matahari.castShadow = true;
  matahari.shadow.mapSize.set(2048, 2048);
  matahari.shadow.radius = 5;
  matahari.shadow.normalBias = 0.6;
  Object.assign(matahari.shadow.camera, {
    left: -BATAS_BAYANGAN_CM,
    right: BATAS_BAYANGAN_CM,
    top: BATAS_BAYANGAN_CM,
    bottom: -BATAS_BAYANGAN_CM,
    near: 1,
    far: 500,
  });
  return [langit, matahari];
}

/** Melempar galat jika peramban tidak mendukung WebGL. */
export function buatPanggung(wadah: HTMLElement) {
  const perender = new WebGLRenderer({ antialias: true, alpha: true });
  perender.shadowMap.enabled = true;
  perender.shadowMap.type = PCFShadowMap;
  perender.domElement.className = "absolute inset-0 size-full";
  wadah.append(perender.domElement);

  const adegan = new Scene();
  adegan.add(...buatCahaya());
  const kamera = new OrthographicCamera(-1, 1, 1, -1, 1, 1000);

  const gambar = ({ pusat, azimut, elevasi, lebarCm, tinggiCm }: SudutPandang) => {
    const { clientWidth: lebar, clientHeight: tinggi } = wadah;
    const cmPerPiksel = Math.max(lebarCm / lebar, tinggiCm / tinggi);
    kamera.right = (lebar * cmPerPiksel) / 2;
    kamera.left = -kamera.right;
    kamera.top = (tinggi * cmPerPiksel) / 2;
    kamera.bottom = -kamera.top;

    const titikPusat = new Vector3(...pusat);
    const mendatar = Math.cos(elevasi * RADIAN_PER_DERAJAT);
    kamera.position
      .set(
        mendatar * Math.sin(azimut * RADIAN_PER_DERAJAT),
        Math.sin(elevasi * RADIAN_PER_DERAJAT),
        mendatar * Math.cos(azimut * RADIAN_PER_DERAJAT),
      )
      .multiplyScalar(JARAK_KAMERA_CM)
      .add(titikPusat);
    kamera.lookAt(titikPusat);
    kamera.updateProjectionMatrix();
    perender.render(adegan, kamera);
  };

  const sesuaikanUkuran = () => {
    perender.setPixelRatio(Math.min(window.devicePixelRatio, KERAPATAN_MAKS));
    perender.setSize(wadah.clientWidth, wadah.clientHeight, false);
  };

  const bongkar = () => {
    perender.dispose();
    perender.domElement.remove();
  };

  return { adegan, kamera, kanvas: perender.domElement, gambar, sesuaikanUkuran, bongkar };
}
