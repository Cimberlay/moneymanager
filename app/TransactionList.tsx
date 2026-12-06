import { deleteTransactionAction } from "@/lib/actions";
import { formatIDR, formatDateID } from "@/lib/format";

type Tx = {
  id: number;
  type: "expense" | "income";
  amount: number;
  note: string | null;
  occurredAt: string;
  categoryName: string | null;
  walletName: string;
};

const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function dayHeader(ymd: string): string {
  const d = new Date(`${ymd}T00:00:00`);
  const hari = DAY_NAMES[d.getDay()];
  const tgl = d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  return `${hari}, ${tgl}`;
}

/** History transaksi dikelompokkan per hari, dengan subtotal harian */
export default function TransactionList({ txs }: { txs: Tx[] }) {
  if (txs.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
        Belum ada transaksi di bulan ini.
      </p>
    );
  }

  // Kelompokkan per tanggal (txs sudah urut tanggal desc dari query)
  const groups = new Map<string, Tx[]>();
  for (const tx of txs) {
    const g = groups.get(tx.occurredAt) ?? [];
    g.push(tx);
    groups.set(tx.occurredAt, g);
  }

  return (
    <div className="flex flex-col gap-5">
      {[...groups.entries()].map(([date, items]) => {
        const inSum = items
          .filter((t) => t.type === "income")
          .reduce((a, t) => a + t.amount, 0);
        const outSum = items
          .filter((t) => t.type === "expense")
          .reduce((a, t) => a + t.amount, 0);
        return (
          <section key={date} className="flex flex-col gap-2">
            {/* Header hari + subtotal */}
            <div className="flex items-baseline justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2">
              <h3 className="text-sm font-semibold capitalize text-zinc-200">
                {dayHeader(date)}
              </h3>
              <div className="flex shrink-0 items-baseline gap-3 text-xs tabular-nums">
                {inSum > 0 && (
                  <span className="text-emerald-400">+{formatIDR(inSum)}</span>
                )}
                {outSum > 0 && (
                  <span className="text-red-400">−{formatIDR(outSum)}</span>
                )}
              </div>
            </div>
            {/* Transaksi hari itu */}
            <ul className="flex flex-col gap-2">
              {items.map((tx) => (
                <li
                  key={tx.id}
                  className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5"
                >
                  <span
                    aria-hidden
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      tx.type === "income"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {tx.type === "income" ? "↓" : "↑"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-100">
                      {tx.categoryName ?? "Tanpa kategori"}
                      <span className="ml-2 text-xs font-normal text-zinc-500">
                        {tx.walletName}
                      </span>
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {formatDateID(tx.occurredAt)}
                      {tx.note ? ` — ${tx.note}` : ""}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-semibold tabular-nums ${
                      tx.type === "income" ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "−"}
                    {formatIDR(tx.amount)}
                  </span>
                  <form action={deleteTransactionAction}>
                    <input type="hidden" name="id" value={tx.id} />
                    <button
                      type="submit"
                      title="Hapus transaksi"
                      className="rounded-lg px-2 py-1 text-xs text-zinc-600 transition-colors hover:bg-red-500/10 hover:text-red-400"
                    >
                      Hapus
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
