import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Masuk — Safar Tour",
};

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Panel kiri — form */}
      <div className="flex flex-col justify-between px-6 py-10 sm:px-10 lg:px-16 lg:py-14">
        <div className="flex items-center gap-3 lg:hidden">
          <div className="rounded-xl bg-white p-2 shadow-elevated">
            <Image src="/brand/logo11.png" alt="Safar Tour" width={110} height={73} className="h-8 w-auto" />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
          <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-gold-300 bg-gold-200/40 px-3 py-1 text-xs font-medium tracking-wide text-gold-700">
            Sistem Internal
          </span>
          <h1 className="text-3xl font-medium text-charcoal-900 sm:text-4xl">Selamat datang kembali</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-charcoal-500">
            Masuk untuk mengelola jamaah, paket umrah, dokumen, dan pembayaran Salamah Farhah Tour.
          </p>

          <div className="mt-9">
            <Suspense fallback={null}>
              <LoginForm />
            </Suspense>
          </div>
        </div>

        <p className="mx-auto text-center text-xs text-charcoal-400 lg:mx-0 lg:text-left">
          &copy; {new Date().getFullYear()} Salamah Farhah Tour. Akses internal staf.
        </p>
      </div>

      {/* Panel kanan — brand */}
      <div className="relative hidden overflow-hidden bg-maroon-800 lg:block">
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 10%, rgba(233,201,128,0.35), transparent 45%), radial-gradient(circle at 85% 85%, rgba(233,201,128,0.22), transparent 50%), radial-gradient(circle at 50% 50%, rgba(44,8,16,0.6), rgba(44,8,16,0.95))",
          }}
        />
        <svg className="absolute inset-0 h-full w-full opacity-[0.06] mix-blend-overlay" aria-hidden>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>

        {/* Motif geometris islami — garis diagonal halus */}
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, var(--gold-300) 0, var(--gold-300) 1px, transparent 1px, transparent 64px)",
          }}
        />

        <div className="relative flex h-full flex-col justify-between p-14">
          <div className="w-fit rounded-2xl bg-white/95 p-4 shadow-floating backdrop-blur">
            <Image src="/brand/logo11.png" alt="Safar Tour" width={220} height={146} className="h-14 w-auto" priority />
          </div>

          <div className="max-w-md">
            <p className="font-display text-2xl leading-snug text-ivory-50">
              &ldquo;Sebaik-baik bekal adalah takwa.&rdquo;
            </p>
            <p className="mt-3 text-sm text-gold-200/90">— Melayani perjalanan ibadah jamaah dengan amanah.</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-xs text-ivory-100/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-gold-400" /> Data Jamaah Terpusat
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-gold-400" /> Dokumen &amp; Pembayaran Tercatat
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-gold-400" /> Keberangkatan Terjadwal Rapi
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
