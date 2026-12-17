/** Pesan error database yang ramah pengguna. 42501 = ditolak RLS (peran akun tidak berwenang). */
export function describeDbError(error: { code?: string; message: string }): string {
  if (error.code === "42501") return "Akun Anda tidak memiliki izin untuk perubahan ini.";
  if (error.code === "23505") return "Data yang sama sudah terdaftar.";
  if (error.code === "23503") return "Data terkait tidak ditemukan atau masih dipakai data lain.";
  return error.message;
}
