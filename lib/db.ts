import { mkdirSync } from "node:fs";
import { drizzle as pgliteDrizzle } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as neonDrizzle } from "drizzle-orm/neon-http";
import { migrate as pgliteMigrate } from "drizzle-orm/pglite/migrator";
import * as schema from "./db/schema";

/**
 * Dev lokal (tanpa DATABASE_URL): Postgres via PGlite — file di ./data/pgdata,
 * tidak perlu install Postgres. Produksi (Vercel + Neon): HTTP driver tanpa pool.
 */

/** Tipe DB gabungan (Neon HTTP di produksi, PGlite di dev lokal) */
type PgliteDb = ReturnType<typeof pgliteDrizzle<typeof schema>>;
type NeonDb = ReturnType<typeof neonDrizzle<typeof schema>>;
export type AppDb = PgliteDb | NeonDb;

let cached: Promise<AppDb> | null = null;

async function connect(): Promise<AppDb> {
  if (process.env.DATABASE_URL) {
    return neonDrizzle(process.env.DATABASE_URL, { schema });
  }
  // PGlite: dataDir relatif ke cwd proyek (pastikan foldernya ada)
  mkdirSync("./data", { recursive: true });
  const client = new PGlite({ dataDir: "./data/pgdata" });
  const db = pgliteDrizzle(client, { schema });
  // Migrasi + seed awal untuk DB lokal (idempotent)
  await pgliteMigrate(db, { migrationsFolder: "./drizzle" });
  await seedIfEmpty(db);
  return db;
}

const DEFAULT_WALLETS: Array<[string, string]> = [
  ["Kas", "cash"],
  ["Rekening Bank", "bank"],
  ["E-Wallet", "ewallet"],
];

const DEFAULT_CATEGORIES: Array<[string, "expense" | "income"]> = [
  ["Makan & Minum", "expense"],
  ["Transportasi", "expense"],
  ["Belanja", "expense"],
  ["Tagihan & Utilitas", "expense"],
  ["Hiburan", "expense"],
  ["Kesehatan", "expense"],
  ["Pendidikan", "expense"],
  ["Lainnya", "expense"],
  ["Gaji", "income"],
  ["Bonus", "income"],
  ["Hadiah", "income"],
  ["Pemasukan Lain", "income"],
];

async function seedIfEmpty(
  db: ReturnType<typeof pgliteDrizzle>,
): Promise<void> {
  const w = await db.select().from(schema.wallets);
  if (w.length === 0) {
    for (const [name, type] of DEFAULT_WALLETS) {
      await db.insert(schema.wallets).values({ name, type });
    }
  }
  const c = await db.select().from(schema.categories);
  if (c.length === 0) {
    for (const [name, type] of DEFAULT_CATEGORIES) {
      await db.insert(schema.categories).values({ name, type });
    }
  }
}

/** Koneksi DB (cached per server instance) */
export async function getDb(): Promise<AppDb> {
  if (!cached) {
    cached = connect();
  }
  return cached;
}
