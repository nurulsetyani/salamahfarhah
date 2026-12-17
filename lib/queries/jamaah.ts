import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { OVERALL_STATUS_MEMBERS, REQUIRED_DOCUMENT_TYPES, getOverallStatus } from "@/lib/constants";
import type {
  DocumentStatus,
  DocumentType,
  Jamaah,
  OverallStatus,
  Package,
  Payment,
  PaymentStatus,
  RegistrationStatus,
} from "@/types/database";

export const PAGE_SIZE = 10;

export interface JamaahRow {
  id: string;
  full_name: string;
  passport_number: string | null;
  phone: string | null;
  package_name: string | null;
  registration_status: RegistrationStatus;
  documentStatus: "lengkap" | "belum_lengkap";
  paymentStatus: PaymentStatus;
  overallStatus: OverallStatus;
}

interface RawJamaahRow {
  id: string;
  full_name: string;
  passport_number: string | null;
  phone: string | null;
  registration_status: RegistrationStatus;
  payment_status: PaymentStatus;
  package: { name: string } | { name: string }[] | null;
  documents: { document_type: DocumentType; status: DocumentStatus }[] | null;
}

/** Supabase bisa mengembalikan relasi to-one sebagai objek atau array; ambil satu objek. */
export function pickOne<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export function hasCompleteDocuments(
  documents: { document_type: DocumentType; status: DocumentStatus }[] | null | undefined,
) {
  const verified = new Set(
    (documents ?? []).filter((d) => d.status === "verified").map((d) => d.document_type),
  );
  return REQUIRED_DOCUMENT_TYPES.every((t) => verified.has(t));
}

function mapRow(row: RawJamaahRow): JamaahRow {
  return {
    id: row.id,
    full_name: row.full_name,
    passport_number: row.passport_number,
    phone: row.phone,
    package_name: pickOne(row.package)?.name ?? null,
    registration_status: row.registration_status,
    documentStatus: hasCompleteDocuments(row.documents) ? "lengkap" : "belum_lengkap",
    paymentStatus: row.payment_status,
    overallStatus: getOverallStatus(row.registration_status),
  };
}

/** Membuang karakter yang punya arti khusus di filter `or()` PostgREST. */
export function sanitizeSearch(value: string) {
  return value.replace(/[%,()*\\]/g, " ").trim();
}

export interface ListJamaahParams {
  search?: string;
  page?: number;
  status?: OverallStatus | "semua";
}

export interface ListJamaahResult {
  rows: JamaahRow[];
  total: number;
  page: number;
  pageCount: number;
}

const EMPTY_RESULT: ListJamaahResult = { rows: [], total: 0, page: 1, pageCount: 1 };

export async function listJamaah(params: ListJamaahParams = {}): Promise<ListJamaahResult> {
  if (!isSupabaseConfigured()) return EMPTY_RESULT;

  const page = Math.max(1, params.page ?? 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  try {
    const supabase = await createClient();
    let query = supabase
      .from("jamaah")
      .select(
        `id, full_name, passport_number, phone, registration_status, payment_status,
         package:packages(name),
         documents:jamaah_documents(document_type, status)`,
        { count: "exact" },
      )
      .order("created_at", { ascending: false });

    const q = params.search ? sanitizeSearch(params.search) : "";
    if (q) {
      query = query.or(`full_name.ilike.%${q}%,passport_number.ilike.%${q}%,phone.ilike.%${q}%`);
    }

    if (params.status && params.status !== "semua" && OVERALL_STATUS_MEMBERS[params.status]) {
      query = query.in("registration_status", OVERALL_STATUS_MEMBERS[params.status]);
    }

    const { data, count, error } = await query.range(from, to);
    if (error) throw error;

    const rows = (data ?? []).map((r) => mapRow(r as unknown as RawJamaahRow));
    const total = count ?? rows.length;
    return { rows, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
  } catch {
    return EMPTY_RESULT;
  }
}

export async function getJamaahById(id: string): Promise<Jamaah | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("jamaah").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data;
  } catch {
    return null;
  }
}

export type JamaahDetailPackage = Pick<
  Package,
  "id" | "name" | "code" | "price" | "departure_date" | "status"
>;

export interface JamaahDetail extends Jamaah {
  package: JamaahDetailPackage | null;
  payments: Pick<
    Payment,
    "id" | "amount" | "payment_date" | "payment_method" | "reference_number" | "status" | "notes"
  >[];
  documents: {
    id: string;
    document_type: DocumentType;
    status: DocumentStatus;
    file_path: string | null;
    notes: string | null;
    uploaded_at: string | null;
  }[];
}

export async function getJamaahDetail(id: string): Promise<JamaahDetail | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jamaah")
      .select(
        `*,
         package:packages(id, name, code, price, departure_date, status),
         documents:jamaah_documents(id, document_type, status, file_path, notes, uploaded_at),
         payments(id, amount, payment_date, payment_method, reference_number, status, notes)`,
      )
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return {
      ...data,
      package: pickOne(data.package),
      documents: data.documents ?? [],
      payments: (data.payments ?? []).map((p: { amount: number | string }) => ({
        ...p,
        amount: Number(p.amount),
      })),
    } as unknown as JamaahDetail;
  } catch {
    return null;
  }
}
