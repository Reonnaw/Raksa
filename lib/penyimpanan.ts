/** Mengembalikan false jika peramban menolak, supaya halaman bisa memberi tahu pengguna. */
export function simpan(kunci: string, nilai: unknown): boolean {
  try {
    localStorage.setItem(kunci, JSON.stringify(nilai));
    return true;
  } catch {
    return false;
  }
}

/** null jika belum ada isi atau penyimpanan peramban diblokir. */
export function bacaTeks(kunci: string): string | null {
  try {
    return localStorage.getItem(kunci);
  } catch {
    return null;
  }
}

/** null jika isi rusak atau bentuknya tidak dikenal, misalnya dari versi lama. */
export function uraikan<T>(teks: string, sesuai: (isi: unknown) => isi is T): T | null {
  try {
    const isi: unknown = JSON.parse(teks);
    return sesuai(isi) ? isi : null;
  } catch {
    return null;
  }
}
