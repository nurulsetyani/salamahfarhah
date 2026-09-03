import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { Package, PackageStatus, RegistrationStatus } from "@/types/database";

export interface PackageOption {
  id: string;
  name: string;
  code: string;
  price: number;
  departure_date: string;
  quota: number;
  registered: number;
}

/** Paket dengan status open/full, untuk dropdown "Daftarkan ke Paket". */
export async function listPackagesForSelect(): Promise<PackageOption[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data: packages } = await supabase
      .from("packages")
      .select("id, name, code, price, departure_date, quota")
      .in("status", ["open", "full"])
      .order("departure_date", { ascending: true });

    if (!packages || packages.length === 0) return [];

    const { data: regs } = await supabase
      .from("registrations")
      .select("package_id")
      .in(
        "package_id",
        packages.map((p) => p.id),
      )
      .not("status", "in", "(batal)");

    const countByPackage = new Map<string, number>();
    for (const r of regs ?? []) {
      countByPackage.set(r.package_id, (countByPackage.get(r.package_id) ?? 0) + 1);
    }

    return packages.map((p) => ({ ...p, registered: countByPackage.get(p.id) ?? 0 }));
  } catch {
    return [];
  }
}

export interface PackageRow extends Package {
  registered: number;
}

export async function listPackages(status?: PackageStatus | "semua"): Promise<PackageRow[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    let query = supabase.from("packages").select("*").order("departure_date", { ascending: true });
    if (status && status !== "semua") query = query.eq("status", status);

    const { data: packages, error } = await query;
    if (error) throw error;
    if (!packages || packages.length === 0) return [];

    const { data: regs } = await supabase
      .from("registrations")
      .select("package_id")
      .in(
        "package_id",
        packages.map((p) => p.id),
      )
      .not("status", "in", "(batal)");

    const countByPackage = new Map<string, number>();
    for (const r of regs ?? []) {
      countByPackage.set(r.package_id, (countByPackage.get(r.package_id) ?? 0) + 1);
    }

    return packages.map((p) => ({ ...p, registered: countByPackage.get(p.id) ?? 0 }));
  } catch {
    return [];
  }
}

export async function getPackageById(id: string): Promise<Package | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("packages").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data;
  } catch {
    return null;
  }
}

export interface PackageRegistrant {
  registrationId: string;
  jamaahId: string;
  fullName: string;
  phone: string;
  status: RegistrationStatus;
}

export async function getPackageRegistrants(packageId: string): Promise<PackageRegistrant[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("registrations")
      .select("id, status, jamaah:jamaah(id, full_name, phone)")
      .eq("package_id", packageId)
      .order("registered_at", { ascending: false });

    return (data ?? []).map((r) => {
      const j = Array.isArray(r.jamaah) ? r.jamaah[0] : r.jamaah;
      return {
        registrationId: r.id,
        jamaahId: j?.id ?? "",
        fullName: j?.full_name ?? "",
        phone: j?.phone ?? "",
        status: r.status,
      };
    });
  } catch {
    return [];
  }
}
