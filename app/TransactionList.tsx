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

export default function TransactionList({ txs }: { txs: Tx[] }) {
  if (txs.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
        Belum ada transaksi di bulan ini.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {txs.map((tx) => (
        <li
          key={tx.id}
          className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <span
                className={`text-sm font-semibold tabular-nums ${
                  tx.type === "income" ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {tx.type === "income" ? "+" : "−"}
                {formatIDR(tx.amount)}
              </span>
              <span className="truncate text-xs text-zinc-500">
                {tx.categoryName ?? "Tanpa kategori"} · {tx.walletName}
              </span>
            </div>
            <p className="truncate text-xs text-zinc-500">
              {formatDateID(tx.occurredAt)}
              {tx.note ? ` — ${tx.note}` : ""}
            </p>
          </div>
          <form action={deleteTransactionAction}>
            <input type="hidden" name="id" value={tx.id} />
            <button
              type="submit"
              title="Hapus transaksi"
              className="rounded-lg px-2 py-1 text-xs text-zinc-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              Hapus
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
