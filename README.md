# RAKSA

Reaching Adaptif untuk Kendali Sensorimotor. Proyek PKM-KC berupa web latihan menjangkau dengan lengan.

## Menjalankan di laptop

Perlu Node.js 20.9 atau lebih baru dan pnpm.

```powershell
pnpm install
pnpm dev
```

Buka http://localhost:3000 di peramban.

## Pemeriksaan

- `pnpm cek` memeriksa tipe TypeScript.
- `pnpm uji` menjalankan test rumus dan adegan 3D di folder `uji`.
- `pnpm lint` memeriksa gaya kode.
- `pnpm build` membuat versi siap terbit.

## Logo

File logo ada di `app/icon.svg`. File yang sama dipakai untuk ikon tab dan menu.

- Garis lengkung adalah lengan pengguna.
- Dua batang lurus dengan satu sendi adalah lengan mekanik di meja.
- Lingkaran berwarna pasir adalah target latihan.
- Kedua lengan bertemu di bawah dan menangkup target. Dalam bahasa Sanskerta, rakṣā berarti menjaga.
