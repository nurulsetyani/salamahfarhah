import type { Metadata } from "next";
import { UserRound } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/format";
import { getUserRoleLabel } from "@/lib/constants";
import { ProfileNameForm } from "@/components/settings/profile-name-form";
import { ChangePasswordForm } from "@/components/settings/change-password-form";

export const metadata: Metadata = { title: "Pengaturan — Safar Tour" };

export default async function PengaturanPage() {
  let profile = { full_name: "Staf Safar Tour", email: "staf@safartour.com", role: "admin" };

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, email, role")
        .eq("id", user.id)
        .maybeSingle();
      if (data) profile = data;
    }
  } catch {
    // Belum terhubung ke Supabase — tampilkan data placeholder.
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-charcoal-900 sm:text-[28px]">Pengaturan</h1>
        <p className="mt-1 text-sm text-charcoal-500">Kelola profil dan keamanan akun Anda.</p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <Avatar className="size-12 border border-border">
            <AvatarFallback className="bg-maroon-700/8 text-sm font-semibold text-maroon-700">
              {getInitials(profile.full_name) || <UserRound className="size-5" />}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium text-charcoal-800">{profile.email}</p>
            <p className="text-xs text-charcoal-400">{getUserRoleLabel(profile.role)}</p>
          </div>
        </div>
        <ProfileNameForm initialName={profile.full_name} />
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <h2 className="mb-4 text-[15px] font-semibold text-charcoal-800">Keamanan</h2>
        <ChangePasswordForm />
      </section>
    </div>
  );
}
