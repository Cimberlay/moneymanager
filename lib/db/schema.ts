import {
  pgTable,
  pgEnum,
  serial,
  varchar,
  text,
  date,
  timestamp,
  integer,
  bigint,
  index,
} from "drizzle-orm/pg-core";

/** Tipe transaksi: pengeluaran / pemasukan */
export const txTypeEnum = pgEnum("tx_type", ["expense", "income"]);

/** Dompet / tempat uang disimpan (kas, rekening bank, e-wallet) */
export const wallets = pgTable("wallets", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  type: varchar("type", { length: 50 }).notNull().default("cash"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Kategori pengeluaran/pemasukan */
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  type: txTypeEnum("type").notNull(),
});

/** Transaksi keuangan */
export const transactions = pgTable(
  "transactions",
  {
    id: serial("id").primaryKey(),
    type: txTypeEnum("type").notNull(),
    // Nominal dalam Rupiah penuh (tanpa sen)
    amount: bigint("amount", { mode: "number" }).notNull(),
    walletId: integer("wallet_id")
      .notNull()
      .references(() => wallets.id, { onDelete: "restrict" }),
    categoryId: integer("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    note: text("note"),
    // Tanggal transaksi terjadi (YYYY-MM-DD)
    occurredAt: date("occurred_at", { mode: "string" }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("tx_occurred_idx").on(t.occurredAt)],
);

export type Wallet = typeof wallets.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
