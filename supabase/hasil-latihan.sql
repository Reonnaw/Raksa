-- Jalankan sekali di Supabase: SQL Editor > tempel semua > Run. Aman dijalankan ulang.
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

-- Tanpa kebijakan RLS, tabel hanya bisa dibuka lewat secret key di server.
alter table public.hasil_latihan enable row level security;
revoke all on public.hasil_latihan from anon, authenticated;
grant select, insert on public.hasil_latihan to service_role;
