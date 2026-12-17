import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { ACTIVE_REGISTRATION_STATUSES } from "@/lib/constants";
import { hasCompleteDocuments } from "@/lib/queries/jamaah";
import type { DocumentStatus, DocumentType, PaymentStatus } from "@/types/database";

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

interface ActiveJamaahRow {
  id: string;
  payment_status: PaymentStatus;
  documents: { document_type: DocumentType; status: DocumentStatus }[] | null;
}

/**
 * Menghitung statistik ringkas untuk kartu dashboard.
 * "Dokumen belum lengkap" dan "pembayaran belum lunas" hanya menghitung jamaah aktif
 * (belum selesai/batal). Status pelunasan dibaca dari jamaah.payment_status, yang
 * dihitung otomatis oleh trigger database dari pembayaran terverifikasi.
 * Mengembalikan nol secara aman jika Supabase belum terkonfigurasi atau query gagal.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  if (!isSupabaseConfigured()) return EMPTY_STATS;

  try {
    const supabase = await createClient();

    const [{ count: totalJamaah }, { data: active, error }] = await Promise.all([
      supabase.from("jamaah").select("id", { count: "exact", head: true }),
      supabase
        .from("jamaah")
        .select("id, payment_status, documents:jamaah_documents(document_type, status)")
        .in("registration_status", ACTIVE_REGISTRATION_STATUSES),
    ]);
    if (error) throw error;

    const rows = (active ?? []) as unknown as ActiveJamaahRow[];

    return {
      totalJamaah: totalJamaah ?? 0,
      jamaahAktif: rows.length,
      dokumenBelumLengkap: rows.filter((r) => !hasCompleteDocuments(r.documents)).length,
      pembayaranBelumLunas: rows.filter((r) => r.payment_status !== "paid").length,
    };
  } catch {
    return EMPTY_STATS;
  }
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
      .in("status", ["open", "closed"])
      .order("departure_date", { ascending: true })
      .limit(5);

    if (!packages || packages.length === 0) return [];

    const { data: jamaah } = await supabase
      .from("jamaah")
      .select("package_id")
      .in(
        "package_id",
        packages.map((p) => p.id),
      )
      .neq("registration_status", "cancelled");

    const countByPackage = new Map<string, number>();
    for (const r of jamaah ?? []) {
      countByPackage.set(r.package_id, (countByPackage.get(r.package_id) ?? 0) + 1);
    }

    return packages.map((p) => ({
      id: p.id,
      name: p.name,
      departureDate: p.departure_date as string,
      registered: countByPackage.get(p.id) ?? 0,
      quota: p.quota,
    }));
  } catch {
    return [];
  }
}
