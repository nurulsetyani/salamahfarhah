"use client";

import { useState } from "react";
import { Loader2, KeyRound } from "lucide-react";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/shared/form-field";

export function ChangePasswordForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (password.length < 8) {
      toast.error("Kata sandi minimal 8 karakter");
      return;
    }
    if (password !== confirm) {
      toast.error("Konfirmasi kata sandi tidak cocok");
      return;
    }

    setSubmitting(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setSubmitting(false);

    if (error) {
      toast.error("Gagal mengubah kata sandi", { description: error.message });
      return;
    }

    toast.success("Kata sandi berhasil diubah");
    setPassword("");
    setConfirm("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Kata Sandi Baru" htmlFor="new_password">
          <Input id="new_password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </FormField>
        <FormField label="Konfirmasi Kata Sandi" htmlFor="confirm_password">
          <Input id="confirm_password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </FormField>
      </div>
      <Button type="submit" disabled={submitting} variant="outline">
        {submitting ? <Loader2 className="animate-spin" /> : <KeyRound />} Ubah Kata Sandi
      </Button>
    </form>
  );
}
