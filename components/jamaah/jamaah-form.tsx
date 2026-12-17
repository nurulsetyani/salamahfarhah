"use client";

import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Package, Save } from "lucide-react";
import { toast } from "sonner";

import { jamaahSchema, type JamaahFormValues } from "@/lib/validations/jamaah";
import { createJamaah, updateJamaah } from "@/lib/actions/jamaah";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "@/components/shared/form-field";
import { cn } from "@/lib/utils";
import { formatDateLong } from "@/lib/format";
import { PACKAGE_STATUS_LABEL } from "@/lib/constants";
import { EmptyState } from "@/components/shared/empty-state";
import type { PackageOption } from "@/lib/queries/packages";
import type { Jamaah } from "@/types/database";

interface JamaahFormProps {
  jamaah?: Jamaah;
  packages: PackageOption[];
}

function toDefaultValues(jamaah?: Jamaah): Partial<JamaahFormValues> {
  if (!jamaah) return { gender: undefined, package_id: undefined };
  return {
    package_id: jamaah.package_id,
    full_name: jamaah.full_name,
    gender: jamaah.gender,
    birth_date: jamaah.birth_date ?? "",
    birth_place: jamaah.birth_place ?? "",
    nik: jamaah.nik ?? "",
    phone: jamaah.phone ?? "",
    email: jamaah.email ?? "",
    address: jamaah.address ?? "",
    passport_number: jamaah.passport_number ?? "",
    passport_issued_date: jamaah.passport_issued_date ?? "",
    passport_expiry: jamaah.passport_expiry ?? "",
    passport_issued_city: jamaah.passport_issued_city ?? "",
    emergency_contact_name: jamaah.emergency_contact_name ?? "",
    emergency_contact_relation: jamaah.emergency_contact_relation ?? "",
    emergency_contact_phone: jamaah.emergency_contact_phone ?? "",
  };
}

export function JamaahForm({ jamaah, packages }: JamaahFormProps) {
  const router = useRouter();
  const isEdit = Boolean(jamaah);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<JamaahFormValues>({
    resolver: zodResolver(jamaahSchema),
    defaultValues: toDefaultValues(jamaah),
  });

  async function onSubmit(values: JamaahFormValues) {
    const result = isEdit ? await updateJamaah(jamaah!.id, values) : await createJamaah(values);

    if (!result.success) {
      toast.error("Gagal menyimpan", { description: result.message });
      return;
    }

    toast.success(isEdit ? "Data jamaah diperbarui" : "Jamaah berhasil ditambahkan");
    router.push(`/jamaah/${result.id}`);
    router.refresh();
  }

  const errClass = (hasError?: boolean) =>
    cn(hasError && "border-destructive focus-visible:ring-destructive/40");

  if (!isEdit && packages.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="Belum ada paket yang bisa dipilih"
        description="Setiap jamaah harus terdaftar pada satu paket. Buat paket umrah (Draft atau Dibuka) terlebih dahulu."
        actionLabel="Kelola Paket Umroh"
        actionHref="/paket"
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
      <section className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <h2 className="text-[15px] font-semibold text-charcoal-800">Paket Umroh</h2>
        <div className="mt-4">
          <FormField label="Paket" htmlFor="package_id" required error={errors.package_id?.message}>
            <Controller
              control={control}
              name="package_id"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="package_id" className={cn("w-full", errClass(!!errors.package_id))}>
                    <SelectValue placeholder="Pilih paket umrah" />
                  </SelectTrigger>
                  <SelectContent>
                    {packages.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                        {p.departure_date ? ` · ${formatDateLong(p.departure_date)}` : ""} · {p.registered}/
                        {p.quota}
                        {p.status !== "open" ? ` · ${PACKAGE_STATUS_LABEL[p.status]}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <h2 className="text-[15px] font-semibold text-charcoal-800">Data Pribadi</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Nama Lengkap" htmlFor="full_name" required error={errors.full_name?.message} className="sm:col-span-2">
            <Input id="full_name" placeholder="Sesuai KTP" className={errClass(!!errors.full_name)} {...register("full_name")} />
          </FormField>

          <FormField label="Jenis Kelamin" htmlFor="gender" required error={errors.gender?.message}>
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="gender" className={cn("w-full", errClass(!!errors.gender))}>
                    <SelectValue placeholder="Pilih jenis kelamin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Laki-laki</SelectItem>
                    <SelectItem value="female">Perempuan</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <FormField label="Tanggal Lahir" htmlFor="birth_date" error={errors.birth_date?.message}>
            <Input id="birth_date" type="date" className={errClass(!!errors.birth_date)} {...register("birth_date")} />
          </FormField>

          <FormField label="Tempat Lahir" htmlFor="birth_place" error={errors.birth_place?.message}>
            <Input id="birth_place" placeholder="Contoh: Jakarta" className={errClass(!!errors.birth_place)} {...register("birth_place")} />
          </FormField>

          <FormField label="NIK" htmlFor="nik" error={errors.nik?.message} hint="16 digit sesuai KTP">
            <Input id="nik" inputMode="numeric" maxLength={16} className={errClass(!!errors.nik)} {...register("nik")} />
          </FormField>

          <FormField label="Nomor HP" htmlFor="phone" error={errors.phone?.message}>
            <Input id="phone" placeholder="08xxxxxxxxxx" className={errClass(!!errors.phone)} {...register("phone")} />
          </FormField>

          <FormField label="Email" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" placeholder="opsional" className={errClass(!!errors.email)} {...register("email")} />
          </FormField>

          <FormField label="Alamat" htmlFor="address" error={errors.address?.message} className="sm:col-span-2">
            <Textarea id="address" rows={3} placeholder="Alamat lengkap sesuai KTP" className={errClass(!!errors.address)} {...register("address")} />
          </FormField>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <h2 className="text-[15px] font-semibold text-charcoal-800">Data Paspor</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Nomor Paspor" htmlFor="passport_number" error={errors.passport_number?.message}>
            <Input id="passport_number" className={errClass(!!errors.passport_number)} {...register("passport_number")} />
          </FormField>

          <FormField label="Tempat Penerbitan" htmlFor="passport_issued_city" error={errors.passport_issued_city?.message}>
            <Input id="passport_issued_city" placeholder="Contoh: Jakarta" {...register("passport_issued_city")} />
          </FormField>

          <FormField label="Tanggal Terbit" htmlFor="passport_issued_date" error={errors.passport_issued_date?.message}>
            <Input id="passport_issued_date" type="date" {...register("passport_issued_date")} />
          </FormField>

          <FormField label="Tanggal Kedaluwarsa" htmlFor="passport_expiry" error={errors.passport_expiry?.message}>
            <Input id="passport_expiry" type="date" {...register("passport_expiry")} />
          </FormField>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <h2 className="text-[15px] font-semibold text-charcoal-800">Kontak Darurat</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Nama" htmlFor="emergency_contact_name" error={errors.emergency_contact_name?.message}>
            <Input id="emergency_contact_name" className={errClass(!!errors.emergency_contact_name)} {...register("emergency_contact_name")} />
          </FormField>

          <FormField label="Hubungan" htmlFor="emergency_contact_relation" error={errors.emergency_contact_relation?.message}>
            <Input id="emergency_contact_relation" placeholder="Contoh: Anak, Suami, Istri" className={errClass(!!errors.emergency_contact_relation)} {...register("emergency_contact_relation")} />
          </FormField>

          <FormField label="Nomor HP" htmlFor="emergency_contact_phone" error={errors.emergency_contact_phone?.message} className="sm:col-span-2">
            <Input id="emergency_contact_phone" placeholder="08xxxxxxxxxx" className={errClass(!!errors.emergency_contact_phone)} {...register("emergency_contact_phone")} />
          </FormField>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 pb-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Batal
        </Button>
        <Button type="submit" disabled={isSubmitting} className="bg-maroon-700 text-ivory-50 hover:bg-maroon-600">
          {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
          {isEdit ? "Simpan Perubahan" : "Simpan Jamaah"}
        </Button>
      </div>
    </form>
  );
}
