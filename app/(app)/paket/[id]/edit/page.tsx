import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { getPackageById } from "@/lib/queries/packages";
import { PackageForm } from "@/components/packages/package-form";

export const metadata: Metadata = { title: "Edit Paket — Safar Tour" };

interface EditPaketPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPaketPage({ params }: EditPaketPageProps) {
  const { id } = await params;
  const pkg = await getPackageById(id);
  if (!pkg) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href={`/paket/${id}`}
          className="inline-flex items-center gap-1 text-sm text-charcoal-400 transition-colors hover:text-charcoal-700"
        >
          <ChevronLeft className="size-3.5" /> Kembali ke Detail Paket
        </Link>
        <h1 className="mt-2 text-2xl font-medium text-charcoal-900 sm:text-[28px]">Edit Paket</h1>
        <p className="mt-1 text-sm text-charcoal-500">Perbarui detail {pkg.name}.</p>
      </div>

      <PackageForm pkg={pkg} />
    </div>
  );
}
