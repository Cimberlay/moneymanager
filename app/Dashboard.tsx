import {
  getExpenseByCategory,
  getMonthTransactions,
} from "@/lib/queries";
import { formatIDR } from "@/lib/format";
import TransactionList from "./TransactionList";

/** Bagian bawah dashboard: rincian kategori + daftar transaksi bulan tsb */
export default async function Dashboard({ y, m }: { y: number; m: number }) {
  const [byCat, txs] = await Promise.all([
    getExpenseByCategory(y, m),
    getMonthTransactions(y, m),
  ]);
  return (
    <div className="flex flex-col gap-6">
      {byCat.length > 0 && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <h2 className="mb-3 text-sm font-medium text-zinc-400">
            Pengeluaran per kategori
          </h2>
          <ul className="flex flex-col gap-2.5">
            {byCat.map((row) => {
              const max = byCat[0].total || 1;
              const pct = Math.max(2, Math.round((row.total / max) * 100));
              return (
                <li key={row.name ?? "tanpa-kategori"}>
                  <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                    <span className="truncate text-zinc-300">
                      {row.name ?? "Tanpa kategori"}
                    </span>
                    <span className="shrink-0 tabular-nums text-zinc-400">
                      {formatIDR(row.total)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-red-400/70"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-sm font-medium text-zinc-400">
          Transaksi ({txs.length})
        </h2>
        <TransactionList txs={txs} />
      </section>
    </div>
  );
}
