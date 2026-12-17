"use client";

import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { packageSchema, type PackageFormValues } from "@/lib/validations/package";
import { createPackage, updatePackage } from "@/lib/actions/packages";
import { PACKAGE_STATUS_LABEL } from "@/lib/constants";
import { Input } from "@/components/ui/input";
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
import type { Package } from "@/types/database";

export function PackageForm({ pkg }: { pkg?: Package }) {
  const router = useRouter();
  const isEdit = Boolean(pkg);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
    defaultValues: pkg
      ? {
          name: pkg.name,
          code: pkg.code,
          departure_date: pkg.departure_date ?? "",
          return_date: pkg.return_date ?? "",
          price: pkg.price,
          quota: pkg.quota,
          status: pkg.status,
        }
      : { status: "draft" },
  });

  async function onSubmit(values: PackageFormValues) {
    const result = isEdit ? await updatePackage(pkg!.id, values) : await createPackage(values);
    if (!result.success) {
      toast.error("Gagal menyimpan paket", { description: result.message });
      return;
    }
    toast.success(isEdit ? "Paket diperbarui" : "Paket berhasil dibuat");
    router.push(`/paket/${result.id}`);
    router.refresh();
  }

  const errClass = (hasError?: boolean) =>
    cn(hasError && "border-destructive focus-visible:ring-destructive/40");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <section className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Nama Paket" htmlFor="name" required error={errors.name?.message} className="sm:col-span-2">
            <Input id="name" placeholder="Contoh: Umrah September 2026" className={errClass(!!errors.name)} {...register("name")} />
          </FormField>

          <FormField label="Kode Paket" htmlFor="code" required error={errors.code?.message} hint="Contoh: UMR-SEP26">
            <Input id="code" placeholder="UMR-SEP26" className={cn("uppercase", errClass(!!errors.code))} {...register("code")} />
          </FormField>

          <FormField label="Status" htmlFor="status" required error={errors.status?.message}>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PACKAGE_STATUS_LABEL).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <FormField label="Tanggal Keberangkatan" htmlFor="departure_date" required error={errors.departure_date?.message}>
            <Input id="departure_date" type="date" className={errClass(!!errors.departure_date)} {...register("departure_date")} />
          </FormField>

          <FormField label="Tanggal Kepulangan" htmlFor="return_date" required error={errors.return_date?.message}>
            <Input id="return_date" type="date" className={errClass(!!errors.return_date)} {...register("return_date")} />
          </FormField>

          <FormField label="Harga Paket (Rp)" htmlFor="price" required error={errors.price?.message}>
            <Input id="price" type="number" min={0} step={100000} className={errClass(!!errors.price)} {...register("price")} />
          </FormField>

          <FormField label="Kuota Maksimal" htmlFor="quota" required error={errors.quota?.message}>
            <Input id="quota" type="number" min={1} className={errClass(!!errors.quota)} {...register("quota")} />
          </FormField>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Batal
        </Button>
        <Button type="submit" disabled={isSubmitting} className="bg-maroon-700 text-ivory-50 hover:bg-maroon-600">
          {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
          {isEdit ? "Simpan Perubahan" : "Simpan Paket"}
        </Button>
      </div>
    </form>
  );
}
