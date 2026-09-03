import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { REQUIRED_DOCUMENT_TYPES } from "@/lib/constants";
import type { DocumentType } from "@/types/database";

export interface DashboardStats {
  totalJamaah: number;
  jamaahAktif: number;
  dokumenBelumLengkap: number;
  pembayaranBelumLunas: number;
}

export interface UpcomingDeparture {
  id: string;
  name: string;
  departureDate: string;
  registered: number;
  quota: number;
}

const EMPTY_STATS: DashboardStats = {
  totalJamaah: 0,
  jamaahAktif: 0,
  dokumenBelumLengkap: 0,
  pembayaranBelumLunas: 0,
};

/**
 * Menghitung statistik ringkas untuk kartu dashboard.
 * Mengembalikan nol secara aman jika Supabase belum terkonfigurasi atau query gagal,
 * supaya dashboard tetap bisa dirender saat pengembangan lokal.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  if (!isSupabaseConfigured()) return EMPTY_STATS;

  try {
    const supabase = await createClient();

    const [{ count: totalJamaah }, activeRegs, docsRows, paymentInfo] = await Promise.all([
      supabase.from("jamaah").select("id", { count: "exact", head: true }),
      supabase.from("registrations").select("jamaah_id").not("status", "in", "(selesai,batal)"),
      supabase
        .from("documents")
        .select("jamaah_id, document_type, status")
        .in("document_type", REQUIRED_DOCUMENT_TYPES),
      getUnpaidRegistrationsCount(),
    ]);

    const jamaahAktif = new Set((activeRegs.data ?? []).map((r) => r.jamaah_id)).size;

    const byJamaah = new Map<string, Set<DocumentType>>();
    for (const row of docsRows.data ?? []) {
      if (row.status !== "lengkap") continue;
      const set = byJamaah.get(row.jamaah_id) ?? new Set<DocumentType>();
      set.add(row.document_type);
      byJamaah.set(row.jamaah_id, set);
    }
    const { data: allJamaahIds } = await supabase.from("jamaah").select("id");
    const dokumenBelumLengkap = (allJamaahIds ?? []).filter((j) => {
      const complete = byJamaah.get(j.id);
      return !complete || REQUIRED_DOCUMENT_TYPES.some((t) => !complete.has(t));
    }).length;

    return {
      totalJamaah: totalJamaah ?? 0,
      jamaahAktif,
      dokumenBelumLengkap,
      pembayaranBelumLunas: paymentInfo,
    };
  } catch {
    return EMPTY_STATS;
  }
}

async function getUnpaidRegistrationsCount(): Promise<number> {
  const supabase = await createClient();

  const { data: regs } = await supabase
    .from("registrations")
    .select("id, package:packages(price)")
    .not("status", "in", "(selesai,batal)");

  if (!regs || regs.length === 0) return 0;

  const { data: payments } = await supabase
    .from("payments")
    .select("registration_id, amount")
    .in(
      "registration_id",
      regs.map((r) => r.id),
    );

  const paidByReg = new Map<string, number>();
  for (const p of payments ?? []) {
    paidByReg.set(p.registration_id, (paidByReg.get(p.registration_id) ?? 0) + p.amount);
  }

  return regs.filter((r) => {
    const price = (r.package as unknown as { price: number } | null)?.price ?? 0;
    const paid = paidByReg.get(r.id) ?? 0;
    return paid < price;
  }).length;
}

/** Paket dengan keberangkatan terdekat (maks. 5), untuk kartu "Keberangkatan Terdekat". */
export async function getUpcomingDepartures(): Promise<UpcomingDeparture[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const supabase = await createClient();
    const today = new Date().toISOString().slice(0, 10);

    const { data: packages } = await supabase
      .from("packages")
      .select("id, name, departure_date, quota")
      .gte("departure_date", today)
      .in("status", ["open", "full"])
      .order("departure_date", { ascending: true })
      .limit(5);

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

    return packages.map((p) => ({
      id: p.id,
      name: p.name,
      departureDate: p.departure_date,
      registered: countByPackage.get(p.id) ?? 0,
      quota: p.quota,
    }));
  } catch {
    return [];
  }
}
