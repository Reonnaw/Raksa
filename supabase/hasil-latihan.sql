-- Jalankan di Supabase: SQL Editor > tempel semua > Run. Aman dijalankan ulang, data lama tetap ada.
create table if not exists public.hasil_latihan (
  peserta text not null check (peserta ~ '^[A-Z]{1,3}[0-9]{1,4}$'),
  selesai_pada timestamptz not null,
  sumber text not null check (sumber in ('simulasi', 'alat')),
  level smallint not null check (level between 1 and 10),
  jumlah_percobaan integer not null check (jumlah_percobaan > 0),
  jumlah_berhasil integer not null check (jumlah_berhasil between 0 and jumlah_percobaan),
  jarak_akhir_cm double precision not null,
  waktu_gerak_ms double precision,
  variasi_waktu_ms double precision,
  sparc double precision,
  indeks_kompensasi double precision,
  -- Hasil yang terkirim dua kali tidak menjadi dua baris.
  primary key (peserta, selesai_pada)
);

-- Kalibrasi yang dipakai sesi itu. Kosong pada sesi dari versi lama.
alter table public.hasil_latihan
  add column if not exists jangkauan_cm double precision,
  add column if not exists sudut_awal double precision,
  add column if not exists sparc_awal double precision;

create table if not exists public.percobaan_latihan (
  peserta text not null,
  selesai_pada timestamptz not null,
  -- Urutan percobaan di dalam sesi, mulai dari 1.
  urutan integer not null check (urutan > 0),
  level smallint not null check (level between 1 and 10),
  target_x_cm double precision not null,
  target_y_cm double precision not null,
  radius_target_cm double precision not null,
  berhasil boolean not null,
  jarak_akhir_cm double precision not null,
  waktu_gerak_ms double precision,
  sparc double precision,
  indeks_kompensasi double precision,
  -- Tiap titik: [x cm, y cm, milidetik sejak target muncul, sudut badan dalam derajat].
  rekaman jsonb,
  primary key (peserta, selesai_pada, urutan),
  foreign key (peserta, selesai_pada) references public.hasil_latihan on delete cascade
);

-- Tanpa kebijakan RLS, tabel hanya bisa dibuka lewat secret key di server.
alter table public.hasil_latihan enable row level security;
alter table public.percobaan_latihan enable row level security;
revoke all on public.hasil_latihan, public.percobaan_latihan from anon, authenticated;
grant select, insert on public.hasil_latihan, public.percobaan_latihan to service_role;
