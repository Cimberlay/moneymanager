"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { addTransactionAction, type ActionState } from "@/lib/actions";
import type { Wallet, Category } from "@/lib/db/schema";

/**
 * Form tambah transaksi. Setelah sukses, field di-reset via
 * form.reset() (sinkronisasi DOM — bukan setState) sehingga lolos
 * aturan react-hooks/set-state-in-effect.
 */
export default function QuickAddForm({
  wallets,
  categories,
  defaultDate,
}: {
  wallets: Wallet[];
  categories: Category[];
  defaultDate: string;
}) {
  const [type, setType] = useState<"expense" | "income">("expense");
  const [state, formAction, pending] = useActionState<
    ActionState | undefined,
    FormData
  >(addTransactionAction, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  // Reset field form setelah sukses (DOM sync, bukan setState)
  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
    }
  }, [state?.ok]);

  const cats = categories.filter((c) => c.type === type);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-3">
      {/* Toggle tipe */}
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-zinc-800/60 p-1">
        <button
          type="button"
          onClick={() => setType("expense")}
          className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            type === "expense"
              ? "bg-red-500/20 text-red-300"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          ↑ Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => setType("income")}
          className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            type === "income"
              ? "bg-emerald-500/20 text-emerald-300"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          ↓ Pemasukan
        </button>
      </div>
      <input type="hidden" name="type" value={type} />

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5 text-sm">
          Nominal (Rp)
          <input
            name="amount"
            inputMode="numeric"
            placeholder="25000"
            required
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 tabular-nums outline-none placeholder:text-zinc-600 focus:border-zinc-500"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          Tanggal
          <input
            type="date"
            name="occurredAt"
            defaultValue={defaultDate}
            required
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 outline-none focus:border-zinc-500"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5 text-sm">
          Dompet
          <select
            name="walletId"
            required
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 outline-none focus:border-zinc-500"
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          Kategori
          <select
            name="categoryId"
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 outline-none focus:border-zinc-500"
          >
            <option value="">— tanpa kategori —</option>
            {cats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-sm">
        Catatan (opsional)
        <input
          name="note"
          placeholder="mis. nasi goreng bu Astuti"
          className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 outline-none placeholder:text-zinc-600 focus:border-zinc-500"
        />
      </label>

      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state?.ok && <p className="text-sm text-emerald-400">Tersimpan ✓</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-zinc-100 px-4 py-2.5 font-semibold text-zinc-950 transition-colors hover:bg-white disabled:opacity-50"
      >
        {pending ? "Menyimpan…" : "Simpan"}
      </button>
    </form>
  );
}
