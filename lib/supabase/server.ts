import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Supabase client untuk dipakai di Server Component, Server Action, atau Route Handler.
 * Wajib di-`await` karena `cookies()` di Next.js App Router bersifat async.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Diabaikan: dipanggil dari Server Component tanpa akses tulis cookie.
            // Sesi tetap di-refresh oleh middleware.
          }
        },
      },
    },
  );
}
