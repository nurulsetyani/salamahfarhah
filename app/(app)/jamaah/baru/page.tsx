import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { JamaahForm } from "@/components/jamaah/jamaah-form";

export const metadata: Metadata = { title: "Tambah Jamaah — Safar Tour" };

export default function TambahJamaahPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/jamaah"
          className="inline-flex items-center gap-1 text-sm text-charcoal-400 transition-colors hover:text-charcoal-700"
        >
          <ChevronLeft className="size-3.5" /> Kembali ke Jamaah
        </Link>
        <h1 className="mt-2 text-2xl font-medium text-charcoal-900 sm:text-[28px]">Tambah Jamaah</h1>
        <p className="mt-1 text-sm text-charcoal-500">Lengkapi data pribadi, paspor, dan kontak darurat.</p>
      </div>

      <JamaahForm />
    </div>
  );
}
