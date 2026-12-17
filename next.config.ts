import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Shared hosting (Hostinger) membatasi jumlah proses saat build.
  // Build dijalankan dengan webpack (lihat package.json) tanpa worker terpisah.
  experimental: {
    cpus: 1,
    webpackBuildWorker: false,
  },
};

export default nextConfig;
