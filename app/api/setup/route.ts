import { sql } from "drizzle-orm";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";
import * as schema from "@/lib/db/schema";

export const dynamic = "force-dynamic";

/**
 * Endpoint setup produksi (Vercel + Neon): dipanggil sekali setelah deploy.
 * Menjalankan migrasi + seed data awal langsung ke database Neon.
 * Diproteksi: hanya boleh dipanggil dengan header yang mengetahui APP_PASSWORD.
 */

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

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  const appPassword = process.env.APP_PASSWORD ?? "";

  if (!appPassword || token !== appPassword) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    return Response.json({ error: "DATABASE_URL not set" }, { status: 500 });
  }

  try {
    const client = neon(dbUrl);
    const db = drizzle(client, { schema });

    // 1) Migrasi
    await migrate(db, { migrationsFolder: "./drizzle" });

    // 2) Seed jika kosong
    const walletsCount = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(schema.wallets);
    const seeded = { wallets: 0, categories: 0 };

    if ((walletsCount[0]?.count ?? 0) === 0) {
      for (const [name, type] of DEFAULT_WALLETS) {
        await db.insert(schema.wallets).values({ name, type });
        seeded.wallets++;
      }
    }

    const catsCount = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(schema.categories);
    if ((catsCount[0]?.count ?? 0) === 0) {
      for (const [name, type] of DEFAULT_CATEGORIES) {
        await db.insert(schema.categories).values({ name, type });
        seeded.categories++;
      }
    }

    return Response.json({
      ok: true,
      migrated: true,
      seeded,
      wallets: walletsCount[0]?.count ?? 0,
      categories: catsCount[0]?.count ?? 0,
    });
  } catch (err) {
    return Response.json(
      { error: String(err instanceof Error ? err.message : err) },
      { status: 500 },
    );
  }
}

// Catatan: pastikan folder drizzle/ ikut terbundel (lihat next.config.ts
// outputFileTracingIncludes).
