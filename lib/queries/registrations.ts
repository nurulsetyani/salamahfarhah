import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { pickOne, sanitizeSearch } from "@/lib/queries/jamaah";
import type { RegistrationStatus } from "@/types/database";

export const PAGE_SIZE = 15;

// Di database, pendaftaran = baris jamaah (package_id + registration_status),
// jadi daftar pendaftaran diambil dari tabel jamaah.
export interface RegistrationListRow {
  id: string;
  status: RegistrationStatus;
  jamaah: { id: string; full_name: string; phone: string | null };
  package: { id: string; name: string; departure_date: string | null } | null;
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
      .from("jamaah")
      .select(
        `id, full_name, phone, registration_status,
         package:packages(id, name, departure_date)`,
        { count: "exact" },
      )
      .order("created_at", { ascending: false });

    if (params.status && params.status !== "semua") {
      query = query.eq("registration_status", params.status);
    }

    const q = params.search ? sanitizeSearch(params.search) : "";
    if (q) {
      query = query.or(`full_name.ilike.%${q}%,phone.ilike.%${q}%`);
    }

    const { data, count, error } = await query.range(from, to);
    if (error) throw error;

    const rows: RegistrationListRow[] = (data ?? []).map((j) => ({
      id: j.id,
      status: j.registration_status,
      jamaah: { id: j.id, full_name: j.full_name, phone: j.phone },
      package: pickOne(j.package),
    }));

    const total = count ?? rows.length;
    return { rows, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
  } catch {
    return EMPTY;
  }
}
