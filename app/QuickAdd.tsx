import { getWallets, getCategories } from "@/lib/queries";
import { todayWIB } from "@/lib/format";
import QuickAddForm from "./QuickAddForm";

/** Form catat transaksi cepat (server component: ambil dompet & kategori) */
export default async function QuickAdd() {
  const [wallets, categories] = await Promise.all([
    getWallets(),
    getCategories(),
  ]);
  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-200">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-zinc-800 text-xs text-zinc-400">＋</span>
        Catat transaksi
      </h2>
      <QuickAddForm
        wallets={wallets}
        categories={categories}
        defaultDate={todayWIB()}
      />
    </section>
  );
}
