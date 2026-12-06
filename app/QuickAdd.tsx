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
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <h2 className="mb-3 text-sm font-medium text-zinc-400">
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
