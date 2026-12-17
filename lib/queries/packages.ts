import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { Package, PackageStatus, RegistrationStatus } from "@/types/database";

export interface PackageOption {
  id: string;
  name: string;
  code: string;
  price: number;
  departure_date: string | null;
  quota: number;
  status: PackageStatus;
  registered: number;
}

/** Jumlah jamaah (tidak termasuk yang batal) per paket. */
async function countJamaahByPackage(packageIds: string[]): Promise<Map<string, number>> {
  const countByPackage = new Map<string, number>();
  if (packageIds.length === 0) return countByPackage;

  const supabase = await createClient();
  const { data } = await supabase
    .from("jamaah")
    .select("package_id")
    .in("package_id", packageIds)
    .neq("registration_status", "cancelled");

  for (const r of data ?? []) {
    countByPackage.set(r.package_id, (countByPackage.get(r.package_id) ?? 0) + 1);
  }
  return countByPackage;
}

/**
 * Paket yang bisa dipilih saat menambah/memindahkan jamaah: semua yang masih draft atau dibuka.
 * `includeId` memastikan paket jamaah saat ini tetap muncul meski statusnya sudah berubah.
 */
export async function listPackagesForSelect(includeId?: string): Promise<PackageOption[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    let query = supabase
      .from("packages")
      .select("id, name, code, price, departure_date, quota, status")
      .order("departure_date", { ascending: true, nullsFirst: false });

    query = includeId
      ? query.or(`status.in.(draft,open),id.eq.${includeId}`)
      : query.in("status", ["draft", "open"]);

    const { data: packages, error } = await query;
    if (error) throw error;
    if (!packages || packages.length === 0) return [];

    const counts = await countJamaahByPackage(packages.map((p) => p.id));
    return packages.map((p) => ({ ...p, registered: counts.get(p.id) ?? 0 }));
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
    let query = supabase
      .from("packages")
      .select("*")
      .order("departure_date", { ascending: true, nullsFirst: false });
    if (status && status !== "semua") query = query.eq("status", status);

    const { data: packages, error } = await query;
    if (error) throw error;
    if (!packages || packages.length === 0) return [];

    const counts = await countJamaahByPackage(packages.map((p) => p.id));
    return packages.map((p) => ({ ...p, registered: counts.get(p.id) ?? 0 }));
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
  jamaahId: string;
  fullName: string;
  phone: string | null;
  status: RegistrationStatus;
}

export async function getPackageRegistrants(packageId: string): Promise<PackageRegistrant[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("jamaah")
      .select("id, full_name, phone, registration_status")
      .eq("package_id", packageId)
      .order("created_at", { ascending: false });

    return (data ?? []).map((j) => ({
      jamaahId: j.id,
      fullName: j.full_name,
      phone: j.phone,
      status: j.registration_status,
    }));
  } catch {
    return [];
  }
}
