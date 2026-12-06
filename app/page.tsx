import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import { formatIDR, monthLabel } from "@/lib/format";
import Dashboard from "./Dashboard";
import MonthNav from "./MonthNav";
import QuickAdd from "./QuickAdd";
import {
  getMonthSummary,
  getWalletsWithBalance,
} from "@/lib/queries";

type SP = Promise<{ y?: string; m?: string }>;

export default function Home({ searchParams }: { searchParams: SP }) {
  // isAuthed (cookies) & searchParams keduanya dinamis -> bungkus semuanya
  // dalam satu <Suspense> agar PPR punya shell statis.
  return (
    <Suspense fallback={<FullSkeleton />}>
      <HomeBody searchParams={searchParams} />
    </Suspense>
  );
}

async function HomeBody({ searchParams }: { searchParams: SP }) {
  if (!(await isAuthed())) redirect("/login");

  const sp = await searchParams;
  const now = new Date();
  const y = /^\d{4}$/.test(sp.y ?? "") ? Number(sp.y) : now.getFullYear();
  const m =
    /^\d{1,2}$/.test(sp.m ?? "") && Number(sp.m) >= 1 && Number(sp.m) <= 12
      ? Number(sp.m)
      : now.getMonth() + 1;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 p-4 sm:p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Keuanganku 💰</h1>
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:border-zinc-600 hover:text-zinc-200"
          >
            Keluar
          </button>
        </form>
      </header>

      <MonthNav y={y} m={m} />

      <Suspense fallback={<SectionSkeleton h={220} />}>
        <SummarySection y={y} m={m} />
      </Suspense>

      <QuickAdd />

      <Suspense fallback={<SectionSkeleton h={320} />}>
        <Dashboard y={y} m={m} />
      </Suspense>
    </main>
  );
}

async function SummarySection({ y, m }: { y: number; m: number }) {
  const [summary, wallets] = await Promise.all([
    getMonthSummary(y, m),
    getWalletsWithBalance(),
  ]);
  const net = summary.income - summary.expense;
  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
        <p className="text-xs text-zinc-400">Pemasukan {monthLabel(y, m)}</p>
        <p className="mt-1 text-lg font-semibold text-emerald-400">
          +{formatIDR(summary.income)}
        </p>
      </div>
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
        <p className="text-xs text-zinc-400">Pengeluaran {monthLabel(y, m)}</p>
        <p className="mt-1 text-lg font-semibold text-red-400">
          −{formatIDR(summary.expense)}
        </p>
      </div>
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
        <p className="text-xs text-zinc-400">Selisih (net)</p>
        <p
          className={`mt-1 text-lg font-semibold ${net >= 0 ? "text-emerald-400" : "text-red-400"}`}
        >
          {net >= 0 ? "+" : "−"}
          {formatIDR(Math.abs(net))}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:col-span-3 sm:grid-cols-3">
        {wallets.map((w) => (
          <div
            key={w.id}
            className="flex items-center justify-between rounded-xl border border-zinc-800/60 bg-zinc-900/60 px-3 py-2"
          >
            <span className="text-sm text-zinc-300">{w.name}</span>
            <span className="text-sm font-medium tabular-nums">
              {formatIDR(w.balance)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionSkeleton({ h }: { h: number }) {
  return (
    <div
      className="animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900/50"
      style={{ height: h }}
    />
  );
}

function FullSkeleton() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 p-4 sm:p-6">
      <div className="h-8 animate-pulse rounded-lg bg-zinc-900/50" />
      <div className="h-12 animate-pulse rounded-2xl bg-zinc-900/50" />
      <div className="h-52 animate-pulse rounded-2xl bg-zinc-900/50" />
      <div className="h-72 animate-pulse rounded-2xl bg-zinc-900/50" />
    </main>
  );
}
