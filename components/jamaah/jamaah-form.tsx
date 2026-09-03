"use client";

import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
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
import type { Jamaah } from "@/types/database";

interface JamaahFormProps {
  jamaah?: Jamaah;
}

function toDefaultValues(jamaah?: Jamaah): Partial<JamaahFormValues> {
  if (!jamaah) return { gender: undefined };
  return {
    full_name: jamaah.full_name,
    gender: jamaah.gender,
    date_of_birth: jamaah.date_of_birth,
    place_of_birth: jamaah.place_of_birth,
    nik: jamaah.nik,
    phone: jamaah.phone,
    email: jamaah.email ?? "",
    address: jamaah.address,
    passport_number: jamaah.passport_number,
    passport_issue_date: jamaah.passport_issue_date ?? "",
    passport_expiry_date: jamaah.passport_expiry_date ?? "",
    passport_issuing_location: jamaah.passport_issuing_location ?? "",
    emergency_contact_name: jamaah.emergency_contact_name,
    emergency_contact_relationship: jamaah.emergency_contact_relationship,
    emergency_contact_phone: jamaah.emergency_contact_phone,
  };
}

export function JamaahForm({ jamaah }: JamaahFormProps) {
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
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
                    <SelectItem value="L">Laki-laki</SelectItem>
                    <SelectItem value="P">Perempuan</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <FormField label="Tanggal Lahir" htmlFor="date_of_birth" required error={errors.date_of_birth?.message}>
            <Input id="date_of_birth" type="date" className={errClass(!!errors.date_of_birth)} {...register("date_of_birth")} />
          </FormField>

          <FormField label="Tempat Lahir" htmlFor="place_of_birth" required error={errors.place_of_birth?.message}>
            <Input id="place_of_birth" placeholder="Contoh: Jakarta" className={errClass(!!errors.place_of_birth)} {...register("place_of_birth")} />
          </FormField>

          <FormField label="NIK" htmlFor="nik" required error={errors.nik?.message} hint="16 digit sesuai KTP">
            <Input id="nik" inputMode="numeric" maxLength={16} className={errClass(!!errors.nik)} {...register("nik")} />
          </FormField>

          <FormField label="Nomor HP" htmlFor="phone" required error={errors.phone?.message}>
            <Input id="phone" placeholder="08xxxxxxxxxx" className={errClass(!!errors.phone)} {...register("phone")} />
          </FormField>

          <FormField label="Email" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" placeholder="opsional" className={errClass(!!errors.email)} {...register("email")} />
          </FormField>

          <FormField label="Alamat" htmlFor="address" required error={errors.address?.message} className="sm:col-span-2">
            <Textarea id="address" rows={3} placeholder="Alamat lengkap sesuai KTP" className={errClass(!!errors.address)} {...register("address")} />
          </FormField>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <h2 className="text-[15px] font-semibold text-charcoal-800">Data Paspor</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Nomor Paspor" htmlFor="passport_number" required error={errors.passport_number?.message}>
            <Input id="passport_number" className={errClass(!!errors.passport_number)} {...register("passport_number")} />
          </FormField>

          <FormField label="Tempat Penerbitan" htmlFor="passport_issuing_location" error={errors.passport_issuing_location?.message}>
            <Input id="passport_issuing_location" placeholder="Contoh: Jakarta" {...register("passport_issuing_location")} />
          </FormField>

          <FormField label="Tanggal Terbit" htmlFor="passport_issue_date" error={errors.passport_issue_date?.message}>
            <Input id="passport_issue_date" type="date" {...register("passport_issue_date")} />
          </FormField>

          <FormField label="Tanggal Kedaluwarsa" htmlFor="passport_expiry_date" error={errors.passport_expiry_date?.message}>
            <Input id="passport_expiry_date" type="date" {...register("passport_expiry_date")} />
          </FormField>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <h2 className="text-[15px] font-semibold text-charcoal-800">Kontak Darurat</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Nama" htmlFor="emergency_contact_name" required error={errors.emergency_contact_name?.message}>
            <Input id="emergency_contact_name" className={errClass(!!errors.emergency_contact_name)} {...register("emergency_contact_name")} />
          </FormField>

          <FormField label="Hubungan" htmlFor="emergency_contact_relationship" required error={errors.emergency_contact_relationship?.message}>
            <Input id="emergency_contact_relationship" placeholder="Contoh: Anak, Suami, Istri" className={errClass(!!errors.emergency_contact_relationship)} {...register("emergency_contact_relationship")} />
          </FormField>

          <FormField label="Nomor HP" htmlFor="emergency_contact_phone" required error={errors.emergency_contact_phone?.message} className="sm:col-span-2">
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
