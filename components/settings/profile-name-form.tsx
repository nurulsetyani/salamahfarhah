"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { updateProfileName } from "@/lib/actions/profile";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/shared/form-field";

export function ProfileNameForm({ initialName }: { initialName: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const result = await updateProfileName(name);
    setSubmitting(false);

    if (!result.success) {
      toast.error("Gagal menyimpan", { description: result.message });
      return;
    }
    toast.success("Nama berhasil diperbarui");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-end">
      <FormField label="Nama Lengkap" htmlFor="full_name" className="flex-1">
        <Input id="full_name" value={name} onChange={(e) => setName(e.target.value)} />
      </FormField>
      <Button type="submit" disabled={submitting} className="bg-maroon-700 text-ivory-50 hover:bg-maroon-600">
        {submitting ? <Loader2 className="animate-spin" /> : <Save />} Simpan
      </Button>
    </form>
  );
}
