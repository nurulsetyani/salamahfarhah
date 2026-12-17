import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { getJamaahById } from "@/lib/queries/jamaah";
import { JamaahForm } from "@/components/jamaah/jamaah-form";
import { listPackagesForSelect } from "@/lib/queries/packages";

export const metadata: Metadata = { title: "Edit Jamaah — Safar Tour" };

interface EditJamaahPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditJamaahPage({ params }: EditJamaahPageProps) {
  const { id } = await params;
  const jamaah = await getJamaahById(id);

  if (!jamaah) notFound();

  const packages = await listPackagesForSelect(jamaah.package_id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href={`/jamaah/${id}`}
          className="inline-flex items-center gap-1 text-sm text-charcoal-400 transition-colors hover:text-charcoal-700"
        >
          <ChevronLeft className="size-3.5" /> Kembali ke Detail Jamaah
        </Link>
        <h1 className="mt-2 text-2xl font-medium text-charcoal-900 sm:text-[28px]">Edit Jamaah</h1>
        <p className="mt-1 text-sm text-charcoal-500">Perbarui data {jamaah.full_name}.</p>
      </div>

      <JamaahForm jamaah={jamaah} packages={packages} />
    </div>
  );
}
