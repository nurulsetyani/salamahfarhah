/**
 * True hanya jika .env.local sudah diisi kredensial Supabase asli (bukan nilai
 * contoh dari .env.local.example). Dipakai untuk menghindari percobaan koneksi
 * jaringan yang lambat/menggantung saat environment lokal belum dikonfigurasi.
 */
export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  return Boolean(url) && Boolean(key) && !url.includes("xxxxxxxxxxxx");
}
