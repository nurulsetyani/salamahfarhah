import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { RegistrationStatus } from "@/types/database";

export const PAGE_SIZE = 15;

export interface RegistrationListRow {
  id: string;
  status: RegistrationStatus;
  registered_at: string;
  jamaah: { id: string; full_name: string; phone: string };
  package: { id: string; name: string; departure_date: string };
}

export interface ListRegistrationsParams {
  search?: string;
  status?: RegistrationStatus | "semua";
  page?: number;
}

export interface ListRegistrationsResult {
  rows: RegistrationListRow[];
  total: number;
  page: number;
  pageCount: number;
}

const EMPTY: ListRegistrationsResult = { rows: [], total: 0, page: 1, pageCount: 1 };

export async function listRegistrations(
  params: ListRegistrationsParams = {},
): Promise<ListRegistrationsResult> {
  if (!isSupabaseConfigured()) return EMPTY;

  const page = Math.max(1, params.page ?? 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  try {
    const supabase = await createClient();
    let query = supabase
      .from("registrations")
      .select(
        `id, status, registered_at,
         jamaah:jamaah(id, full_name, phone),
         package:packages(id, name, departure_date)`,
        { count: "exact" },
      )
      .order("registered_at", { ascending: false });

    if (params.status && params.status !== "semua") {
      query = query.eq("status", params.status);
    }

    const { data, count, error } = await query.range(from, to);
    if (error) throw error;

    let rows = (data ?? []).map((r) => {
      const jamaah = Array.isArray(r.jamaah) ? r.jamaah[0] : r.jamaah;
      const pkg = Array.isArray(r.package) ? r.package[0] : r.package;
      return { ...r, jamaah, package: pkg } as RegistrationListRow;
    });

    if (params.search) {
      const q = params.search.trim().toLowerCase();
      rows = rows.filter(
        (r) =>
          r.jamaah.full_name.toLowerCase().includes(q) ||
          r.package.name.toLowerCase().includes(q) ||
          r.jamaah.phone.includes(q),
      );
    }

    const total = count ?? rows.length;
    return { rows, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
  } catch {
    return EMPTY;
  }
}
