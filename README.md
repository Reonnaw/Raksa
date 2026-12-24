# RAKSA

Reaching Adaptif untuk Kendali Sensorimotor. Proyek PKM-KC berupa web latihan menjangkau dengan lengan.

## Menjalankan di laptop

Perlu Node.js 20.9 atau lebih baru dan pnpm.

```powershell
pnpm install
pnpm dev
```

Buka http://localhost:3000 di peramban.

Tanpa pengaturan apa pun, web memakai mode simulasi dengan mouse atau sentuhan.

## Memakai alat dan riwayat

Data alat lewat EMQX Cloud Serverless langsung ke peramban. Hasil latihan lewat `/api/hasil` ke Supabase.

1. Di Supabase, buka SQL Editor lalu jalankan isi `supabase/hasil-latihan.sql`.
2. Salin `.env.example` menjadi `.env.local`, lalu isi. Berkas ini tidak ikut commit.
3. Jalankan ulang `pnpm dev`.
4. Buka halaman Pengaturan. Pilih sumber gerak, lalu isi kode peserta dan kode akses.
5. Ulangi Atur posisi. Kalibrasi simulasi, alat, dan tiap peserta disimpan terpisah.

`NEXT_PUBLIC_MQTT_USER` harus memakai pengguna yang hanya boleh Subscribe, karena sandinya bisa dibaca semua pengunjung.

## Data dari ESP32

ESP32 menyambung ke EMQX di port 8883 (TLS) dan mengirim ke topik `raksa/gerak`. Sampel diambil 50 kali per detik, lalu 6 sampel digabung dalam satu pesan tiap 120 ms, karena EMQX membatasi 10 pesan per detik untuk tiap perangkat.

```json
[
  { "joint_1": -38, "joint_2": -94, "trunk_angle": 2.1, "timestamp": 120340 },
  { "joint_1": -37.8, "joint_2": -93.6, "trunk_angle": 2.1, "timestamp": 120360 }
]
```

- `joint_1`: sudut batang 1 dari sumbu X, dalam derajat. Lurus ke arah pengguna = -90.
- `joint_2`: sudut batang 2 terhadap batang 1. Lengan lurus = 0.
- `trunk_angle`: sudut badan dalam derajat, `null` jika IMU terlepas.
- `timestamp`: milidetik sejak ESP32 menyala.

Panjang batang dan letak poros ada di `lib/posisi.ts`. Angkanya masih dari model 3D dan harus diganti dengan ukuran alat asli.

## Menerbitkan di Vercel

1. Isi variabel dari `.env.example` di Settings > Environment Variables.
2. Push ke `main`. Vercel membuat versi baru secara otomatis.

Perubahan variabel baru berlaku setelah Redeploy.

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
