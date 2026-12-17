import type { Jamaah } from "@/types/database";
import { formatDate } from "@/lib/format";
import { GENDER_LABEL } from "@/lib/constants";

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="text-xs text-charcoal-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-charcoal-800">{value || "—"}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
      <h3 className="text-[15px] font-semibold text-charcoal-800">{title}</h3>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">{children}</div>
    </div>
  );
}

export function PersonalTab({ jamaah }: { jamaah: Jamaah }) {
  return (
    <div className="space-y-4">
      <Section title="Data Pribadi">
        <Field label="Nama Lengkap" value={jamaah.full_name} />
        <Field label="Jenis Kelamin" value={GENDER_LABEL[jamaah.gender]} />
        <Field label="Tanggal Lahir" value={jamaah.birth_date ? formatDate(jamaah.birth_date) : null} />
        <Field label="Tempat Lahir" value={jamaah.birth_place} />
        <Field label="NIK" value={jamaah.nik} />
        <Field label="Nomor HP" value={jamaah.phone} />
        <Field label="Email" value={jamaah.email} />
        <Field label="Alamat" value={jamaah.address} />
      </Section>

      <Section title="Data Paspor">
        <Field label="Nomor Paspor" value={jamaah.passport_number} />
        <Field label="Tempat Penerbitan" value={jamaah.passport_issued_city} />
        <Field
          label="Tanggal Terbit"
          value={jamaah.passport_issued_date ? formatDate(jamaah.passport_issued_date) : null}
        />
        <Field
          label="Tanggal Kedaluwarsa"
          value={jamaah.passport_expiry ? formatDate(jamaah.passport_expiry) : null}
        />
      </Section>

      <Section title="Kontak Darurat">
        <Field label="Nama" value={jamaah.emergency_contact_name} />
        <Field label="Hubungan" value={jamaah.emergency_contact_relation} />
        <Field label="Nomor HP" value={jamaah.emergency_contact_phone} />
      </Section>
    </div>
  );
}
