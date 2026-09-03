import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { REQUIRED_DOCUMENT_TYPES, getOverallStatus, getPaymentStatus } from "@/lib/constants";
import type {
  DocumentStatus,
  DocumentType,
  Jamaah,
  OverallStatus,
  PaymentStatus,
  RegistrationStatus,
} from "@/types/database";

export const PAGE_SIZE = 10;

export interface JamaahRow {
  id: string;
  full_name: string;
  passport_number: string;
  phone: string;
  photo_url: string | null;
  package_name: string | null;
  registration_status: RegistrationStatus | null;
  documentStatus: "lengkap" | "belum_lengkap";
  paymentStatus: PaymentStatus;
  overallStatus: OverallStatus;
}

interface RawRegistration {
  id: string;
  status: RegistrationStatus;
  registered_at: string;
  package: { name: string; price: number } | { name: string; price: number }[] | null;
  payments: { amount: number }[] | null;
}

interface RawJamaahRow {
  id: string;
  full_name: string;
  passport_number: string;
  phone: string;
  photo_url: string | null;
  documents: { document_type: DocumentType; status: DocumentStatus }[] | null;
  registrations: RawRegistration[] | null;
}

function pickPackage(pkg: RawRegistration["package"]) {
  return Array.isArray(pkg) ? pkg[0] : pkg;
}

function mapRow(row: RawJamaahRow): JamaahRow {
  const registration = [...(row.registrations ?? [])].sort(
    (a, b) => new Date(b.registered_at).getTime() - new Date(a.registered_at).getTime(),
  )[0];

  const completedDocs = new Set(
    (row.documents ?? []).filter((d) => d.status === "lengkap").map((d) => d.document_type),
  );
  const documentStatus = REQUIRED_DOCUMENT_TYPES.every((t) => completedDocs.has(t))
    ? "lengkap"
    : "belum_lengkap";

  const pkg = registration ? pickPackage(registration.package) : null;
  const totalPaid = (registration?.payments ?? []).reduce((sum, p) => sum + p.amount, 0);
  const paymentStatus = getPaymentStatus(totalPaid, pkg?.price ?? 0);

  return {
    id: row.id,
    full_name: row.full_name,
    passport_number: row.passport_number,
    phone: row.phone,
    photo_url: row.photo_url,
    package_name: pkg?.name ?? null,
    registration_status: registration?.status ?? null,
    documentStatus,
    paymentStatus,
    overallStatus: getOverallStatus(registration?.status ?? null),
  };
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
        `id, full_name, passport_number, phone, photo_url,
         documents(document_type, status),
         registrations(id, status, registered_at, package:packages(name, price), payments(amount))`,
        { count: "exact" },
      )
      .order("created_at", { ascending: false });

    if (params.search) {
      const q = params.search.trim();
      query = query.or(
        `full_name.ilike.%${q}%,passport_number.ilike.%${q}%,phone.ilike.%${q}%`,
      );
    }

    const { data, count, error } = await query.range(from, to);
    if (error) throw error;

    let rows = (data ?? []).map((r) => mapRow(r as unknown as RawJamaahRow));

    if (params.status && params.status !== "semua") {
      rows = rows.filter((r) => r.overallStatus === params.status);
    }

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

export interface JamaahDetail extends Jamaah {
  registrations: {
    id: string;
    status: RegistrationStatus;
    registered_at: string;
    package: { id: string; name: string; code: string; price: number; departure_date: string };
    payments: { id: string; amount: number; payment_date: string; payment_method: string; notes: string | null }[];
  }[];
  documents: { id: string; document_type: DocumentType; status: DocumentStatus; file_path: string | null; notes: string | null; uploaded_at: string | null }[];
}

export async function getJamaahDetail(id: string): Promise<JamaahDetail | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jamaah")
      .select(
        `*,
         documents(id, document_type, status, file_path, notes, uploaded_at),
         registrations(id, status, registered_at,
           package:packages(id, name, code, price, departure_date),
           payments(id, amount, payment_date, payment_method, notes))`,
      )
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    const registrations = (data.registrations ?? []).map(
      (r: { package: unknown } & Record<string, unknown>) => ({
        ...r,
        package: Array.isArray(r.package) ? r.package[0] : r.package,
      }),
    );

    return { ...data, registrations } as unknown as JamaahDetail;
  } catch {
    return null;
  }
}
