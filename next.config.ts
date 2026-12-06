import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite membaca file .wasm & data langsung dari disk — jangan dibundle
  serverExternalPackages: ["@electric-sql/pglite"],
  // App ini sepenuhnya dinamis (auth + data pribadi per request),
  // jadi cacheComponents/PPR tidak diperlukan dan malah menghambat
  // (melarang new Date()/cookies di luar aturan prerender yang ketat).
  cacheComponents: false,
  partialPrefetching: false,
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
