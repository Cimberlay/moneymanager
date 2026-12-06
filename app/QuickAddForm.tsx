"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { addTransactionAction, type ActionState } from "@/lib/actions";
import type { Wallet, Category } from "@/lib/db/schema";

/**
 * Form tambah transaksi. Setelah sukses, field di-reset via
 * form.reset() (sinkronisasi DOM — bukan setState).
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
      {/* Toggle tipe: segmented control */}
      <div
        role="tablist"
        className="grid grid-cols-2 gap-1 rounded-xl bg-zinc-800/70 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={type === "expense"}
          onClick={() => setType("expense")}
          className={`rounded-lg px-3 py-2 text-sm font-medium transition-all ${
            type === "expense"
              ? "bg-red-500/20 text-red-300 shadow-inner"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          ↑ Pengeluaran
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={type === "income"}
          onClick={() => setType("income")}
          className={`rounded-lg px-3 py-2 text-sm font-medium transition-all ${
            type === "income"
              ? "bg-emerald-500/20 text-emerald-300 shadow-inner"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          ↓ Pemasukan
        </button>
      </div>
      <input type="hidden" name="type" value={type} />

      {/* Nominal: input besar dengan prefix Rp */}
      <div className="flex items-center gap-2 rounded-xl border border-zinc-700/80 bg-zinc-800/60 px-3.5 focus-within:border-emerald-500/60">
        <span className="text-sm font-semibold text-zinc-500">Rp</span>
        <input
          name="amount"
          inputMode="numeric"
          placeholder="0"
          required
          className="tnum h-12 w-full bg-transparent text-xl font-bold text-zinc-50 outline-none placeholder:text-zinc-600"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
          Tanggal
          <input
            type="date"
            name="occurredAt"
            defaultValue={defaultDate}
            required
            className="rounded-xl border border-zinc-700/80 bg-zinc-800/60 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-emerald-500/60"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
          Dompet
          <select
            name="walletId"
            required
            className="rounded-xl border border-zinc-700/80 bg-zinc-800/60 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-emerald-500/60"
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
        Kategori
        <select
          name="categoryId"
          className="rounded-xl border border-zinc-700/80 bg-zinc-800/60 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-emerald-500/60"
        >
          <option value="">— tanpa kategori —</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
        Catatan (opsional)
        <input
          name="note"
          placeholder="mis. nasi goreng bu Astuti"
          className="rounded-xl border border-zinc-700/80 bg-zinc-800/60 px-3 py-2.5 text-sm text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-emerald-500/60"
        />
      </label>

      {state?.error && (
        <p className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p className="rounded-xl bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300">
          Tersimpan ✓
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="h-12 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-50"
      >
        {pending ? "Menyimpan…" : "Simpan"}
      </button>
    </form>
  );
}
