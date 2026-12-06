import { defineConfig } from "drizzle-kit";

// Tanpa DATABASE_URL -> dev lokal pakai PGlite (file di ./data/pgdata).
// Dengan DATABASE_URL (Neon) -> migrasi langsung ke production database.
const isLocal = !process.env.DATABASE_URL;

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  ...(isLocal ? { driver: "pglite" } : {}),
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "file:./data/pgdata",
  },
});
