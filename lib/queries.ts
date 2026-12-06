import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import { getDb } from "./db";
import { categories, transactions, wallets } from "./db/schema";
import { monthRange } from "@/lib/format";

/** Semua dompet + saldo berjalan (pemasukan - pengeluaran semua waktu) */
export async function getWalletsWithBalance() {
  const db = await getDb();
  return db
    .select({
      id: wallets.id,
      name: wallets.name,
      type: wallets.type,
      balance: sql<number>`coalesce(sum(case when ${transactions.type} = 'income' then ${transactions.amount} else -${transactions.amount} end), 0)`.mapWith(
        Number,
      ),
    })
    .from(wallets)
    .leftJoin(transactions, eq(transactions.walletId, wallets.id))
    .groupBy(wallets.id, wallets.name, wallets.type)
    .orderBy(wallets.id);
}

/** Ringkasan bulan: total pemasukan & pengeluaran pada bulan tsb */
export async function getMonthSummary(y: number, m: number) {
  const db = await getDb();
  const { start, end } = monthRange(y, m);
  const [row] = await db
    .select({
      income:
        sql<number>`coalesce(sum(case when ${transactions.type} = 'income' then ${transactions.amount} else 0 end), 0)`.mapWith(
          Number,
        ),
      expense:
        sql<number>`coalesce(sum(case when ${transactions.type} = 'expense' then ${transactions.amount} else 0 end), 0)`.mapWith(
          Number,
        ),
    })
    .from(transactions)
    .where(
      and(gte(transactions.occurredAt, start), lt(transactions.occurredAt, end)),
    );
  return row ?? { income: 0, expense: 0 };
}

/** Daftar transaksi pada bulan tsb, terbaru duluan */
export async function getMonthTransactions(y: number, m: number) {
  const db = await getDb();
  const { start, end } = monthRange(y, m);
  return db
    .select({
      id: transactions.id,
      type: transactions.type,
      amount: transactions.amount,
      note: transactions.note,
      occurredAt: transactions.occurredAt,
      categoryName: categories.name,
      walletName: wallets.name,
    })
    .from(transactions)
    .innerJoin(wallets, eq(transactions.walletId, wallets.id))
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(gte(transactions.occurredAt, start), lt(transactions.occurredAt, end)),
    )
    .orderBy(desc(transactions.occurredAt), desc(transactions.id));
}

/** Rincian pengeluaran per kategori pada bulan tsb */
export async function getExpenseByCategory(y: number, m: number) {
  const db = await getDb();
  const { start, end } = monthRange(y, m);
  return db
    .select({
      name: sql<string | null>`${categories.name}`,
      total: sql<number>`coalesce(sum(${transactions.amount}), 0)`.mapWith(Number),
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(
        gte(transactions.occurredAt, start),
        lt(transactions.occurredAt, end),
        eq(transactions.type, "expense"),
      ),
    )
    .groupBy(categories.name)
    .orderBy(desc(sql`coalesce(sum(${transactions.amount}), 0)`));
}

/** Daftar dompet (untuk form) */
export async function getWallets() {
  const db = await getDb();
  return db.select().from(wallets).orderBy(wallets.id);
}

/** Daftar kategori (untuk form) */
export async function getCategories() {
  const db = await getDb();
  return db.select().from(categories).orderBy(categories.id);
}
