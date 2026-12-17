"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { addPayment } from "@/lib/actions/payments";
import { paymentSchema, type PaymentFormValues } from "@/lib/validations/package";
import { PAYMENT_METHOD_LABEL } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FormField } from "@/components/shared/form-field";
import { cn } from "@/lib/utils";

export function AddPaymentDialog({
  jamaahId,
  packageId,
  remaining,
}: {
  jamaahId: string;
  packageId: string;
  remaining: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      payment_date: new Date().toISOString().slice(0, 10),
      payment_method: "bank_transfer",
      amount: remaining > 0 ? remaining : undefined,
    },
  });

  async function onSubmit(values: PaymentFormValues) {
    const result = await addPayment(jamaahId, packageId, values);
    if (!result.success) {
      toast.error("Gagal mencatat pembayaran", { description: result.message });
      return;
    }
    toast.success("Pembayaran dicatat", { description: "Menunggu verifikasi sebelum dihitung lunas." });
    reset();
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-maroon-700 text-ivory-50 hover:bg-maroon-600">
          <Plus /> Catat Pembayaran
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Catat Pembayaran</DialogTitle>
          <DialogDescription>
            Masukkan detail pembayaran dari jamaah. Pembayaran baru berstatus &ldquo;Menunggu Verifikasi&rdquo;
            sampai diverifikasi.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField label="Tanggal Pembayaran" htmlFor="payment_date" required error={errors.payment_date?.message}>
            <Input id="payment_date" type="date" {...register("payment_date")} />
          </FormField>

          <FormField label="Jumlah" htmlFor="amount" required error={errors.amount?.message}>
            <Input
              id="amount"
              type="number"
              min={0}
              step={1000}
              className={cn(errors.amount && "border-destructive")}
              {...register("amount")}
            />
          </FormField>

          <FormField label="Metode Pembayaran" htmlFor="payment_method" required error={errors.payment_method?.message}>
            <Controller
              control={control}
              name="payment_method"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="payment_method" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PAYMENT_METHOD_LABEL).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <FormField label="No. Referensi" htmlFor="reference_number" error={errors.reference_number?.message}>
            <Input id="reference_number" placeholder="Opsional, mis. no. bukti transfer" {...register("reference_number")} />
          </FormField>

          <FormField label="Catatan" htmlFor="notes" error={errors.notes?.message}>
            <Textarea id="notes" rows={2} placeholder="Opsional" {...register("notes")} />
          </FormField>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting} className="bg-maroon-700 text-ivory-50 hover:bg-maroon-600">
              {isSubmitting && <Loader2 className="animate-spin" />} Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
