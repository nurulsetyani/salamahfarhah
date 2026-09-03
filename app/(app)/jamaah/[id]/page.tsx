import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { getJamaahDetail } from "@/lib/queries/jamaah";
import { listPackagesForSelect } from "@/lib/queries/packages";
import { getCurrentRegistration, getPaymentSummary, getRequiredDocsCompletion } from "@/lib/jamaah-helpers";
import { JamaahDetailHeader } from "@/components/jamaah/jamaah-detail-header";
import { OverviewTab } from "@/components/jamaah/tabs/overview-tab";
import { PersonalTab } from "@/components/jamaah/tabs/personal-tab";
import { DocumentsTab } from "@/components/jamaah/tabs/documents-tab";
import { RegistrationTab } from "@/components/jamaah/tabs/registration-tab";
import { PaymentsTab } from "@/components/jamaah/tabs/payments-tab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata: Metadata = { title: "Detail Jamaah — Safar Tour" };

const VALID_TABS = ["overview", "data", "dokumen", "pendaftaran", "pembayaran"];

interface JamaahDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export default async function JamaahDetailPage({ params, searchParams }: JamaahDetailPageProps) {
  const { id } = await params;
  const { tab } = await searchParams;
  const [jamaah, availablePackages] = await Promise.all([
    getJamaahDetail(id),
    listPackagesForSelect(),
  ]);

  if (!jamaah) notFound();

  const registration = getCurrentRegistration(jamaah);
  const initialTab = tab && VALID_TABS.includes(tab) ? tab : "overview";

  const docs = getRequiredDocsCompletion(jamaah);
  const documentsComplete = docs.completed >= docs.total;
  const payment = getPaymentSummary(jamaah);
  const paymentComplete = payment.remaining <= 0 && payment.price > 0;

  return (
    <div className="space-y-6">
      <Link
        href="/jamaah"
        className="inline-flex items-center gap-1 text-sm text-charcoal-400 transition-colors hover:text-charcoal-700"
      >
        <ChevronLeft className="size-3.5" /> Kembali ke Jamaah
      </Link>

      <JamaahDetailHeader jamaah={jamaah} />

      <Tabs defaultValue={initialTab}>
        <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="data">Data Pribadi</TabsTrigger>
          <TabsTrigger value="dokumen">Dokumen</TabsTrigger>
          <TabsTrigger value="pendaftaran">Pendaftaran</TabsTrigger>
          <TabsTrigger value="pembayaran">Pembayaran</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5">
          <OverviewTab jamaah={jamaah} />
        </TabsContent>
        <TabsContent value="data" className="mt-5">
          <PersonalTab jamaah={jamaah} />
        </TabsContent>
        <TabsContent value="dokumen" className="mt-5">
          <DocumentsTab jamaahId={jamaah.id} documents={jamaah.documents} />
        </TabsContent>
        <TabsContent value="pendaftaran" className="mt-5">
          <RegistrationTab
            jamaahId={jamaah.id}
            registration={registration}
            availablePackages={availablePackages}
            documentsComplete={documentsComplete}
            paymentComplete={paymentComplete}
          />
        </TabsContent>
        <TabsContent value="pembayaran" className="mt-5">
          <PaymentsTab jamaah={jamaah} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
