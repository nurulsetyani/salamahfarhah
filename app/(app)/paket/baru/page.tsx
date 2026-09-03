import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { PackageForm } from "@/components/packages/package-form";

export const metadata: Metadata = { title: "Tambah Paket — Safar Tour" };

export default function TambahPaketPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/paket"
          className="inline-flex items-center gap-1 text-sm text-charcoal-400 transition-colors hover:text-charcoal-700"
        >
          <ChevronLeft className="size-3.5" /> Kembali ke Paket Umroh
        </Link>
        <h1 className="mt-2 text-2xl font-medium text-charcoal-900 sm:text-[28px]">Tambah Paket Umroh</h1>
        <p className="mt-1 text-sm text-charcoal-500">Lengkapi detail paket keberangkatan.</p>
      </div>

      <PackageForm />
    </div>
  );
}
