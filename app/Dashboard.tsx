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
  const totalCat = byCat.reduce((a, r) => a + r.total, 0);
  return (
    <div className="flex flex-col gap-5">
      {byCat.length > 0 && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-zinc-200">
              Pengeluaran per kategori
            </h2>
            <span className="tnum text-xs text-zinc-500">
              total {formatIDR(totalCat)}
            </span>
          </div>
          <ul className="flex flex-col gap-3">
            {byCat.map((row) => {
              const pct =
                totalCat > 0 ? Math.max(2, Math.round((row.total / totalCat) * 100)) : 0;
              return (
                <li key={row.name ?? "tanpa-kategori"}>
                  <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                    <span className="truncate text-zinc-300">
                      {row.name ?? "Tanpa kategori"}
                      <span className="ml-2 text-[11px] text-zinc-500">{pct}%</span>
                    </span>
                    <span className="tnum shrink-0 text-zinc-400">
                      {formatIDR(row.total)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-red-500/80 to-red-400/60"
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
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-zinc-200">
            Riwayat transaksi
          </h2>
          <span className="tnum text-xs text-zinc-500">{txs.length} transaksi</span>
        </div>
        <TransactionList txs={txs} />
      </section>
    </div>
  );
}
