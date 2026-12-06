import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite membaca file .wasm & data langsung dari disk — jangan dibundle
  serverExternalPackages: ["@electric-sql/pglite"],
  // App ini sepenuhnya dinamis (auth + data pribadi per request),
  // jadi cacheComponents/PPR tidak diperlukan dan malah menghambat
  // (melarang new Date()/cookies di luar aturan prerender yang ketat).
  cacheComponents: false,
  partialPrefetching: false,
  // Folder migrasi drizzle harus ikut terbundel ke serverless function
  // agar endpoint /api/setup bisa menjalankan migrasi di produksi.
  outputFileTracingIncludes: {
    "/api/setup": ["./drizzle/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
