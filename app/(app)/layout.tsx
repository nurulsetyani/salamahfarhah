import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  let user = { name: "Staf Safar Tour", email: "staf@safartour.com", role: "admin" };

  try {
    const supabase = await createClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (authUser) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, email, role")
        .eq("id", authUser.id)
        .maybeSingle();

      user = {
        name: profile?.full_name ?? authUser.email ?? "Staf",
        email: profile?.email ?? authUser.email ?? "",
        role: profile?.role ?? "tour_leader",
      };
    }
  } catch {
    // Supabase belum terhubung (kredensial belum diisi) — tampilkan identitas
    // placeholder agar layout tetap bisa dikerjakan/di-preview secara lokal.
  }

  return <AppShell user={user}>{children}</AppShell>;
}
