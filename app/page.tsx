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
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-5 p-4 pb-24 sm:p-6 sm:pb-24">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-base font-bold text-emerald-400">
            Rp
          </span>
          <div>
            <h1 className="text-base font-semibold leading-tight">Keuanganku</h1>
            <p className="text-[11px] text-zinc-500">Catat pemasukan &amp; pengeluaran</p>
          </div>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-xl border border-zinc-800 px-3 py-1.5 text-xs text-zinc-500 transition-colors hover:border-zinc-600 hover:text-zinc-300"
          >
            Keluar
          </button>
        </form>
      </header>

      <Suspense fallback={<SectionSkeleton h={340} />}>
        <SummarySection y={y} m={m} />
      </Suspense>

      <MonthNav y={y} m={m} />

      <QuickAdd />

      <Suspense fallback={<SectionSkeleton h={360} />}>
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
  const totalBalance = wallets.reduce((a, w) => a + w.balance, 0);

  // rasio pengeluaran terhadap pemasukan bulan ini
  const spendRatio =
    summary.income > 0
      ? Math.min(100, Math.round((summary.expense / summary.income) * 100))
      : summary.expense > 0
        ? 100
        : 0;

  return (
    <section className="flex flex-col gap-4">
      {/* KARTU HERO: total saldo — jangkar visual halaman */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/15 via-zinc-900 to-zinc-900 p-5">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />
        <p className="text-xs font-medium uppercase tracking-wider text-emerald-300/80">
          Total saldo semua dompet
        </p>
        <p className="tnum mt-1.5 text-4xl font-bold tracking-tight text-white">
          {formatIDR(totalBalance)}
        </p>

        {/* bar rasio bulan ini */}
        {summary.income > 0 && (
          <div className="mt-4">
            <div className="mb-1.5 flex items-baseline justify-between text-[11px] text-zinc-400">
              <span>
                Terpakai dari pemasukan bulan ini:{" "}
                <span className="tnum font-semibold text-zinc-200">
                  {spendRatio}%
                </span>
              </span>
              <span className="tnum">
                {formatIDR(summary.expense)} / {formatIDR(summary.income)}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
              <div
                className={`h-full rounded-full transition-all ${
                  spendRatio > 90
                    ? "bg-red-400"
                    : spendRatio > 60
                      ? "bg-amber-400"
                      : "bg-emerald-400"
                }`}
                style={{ width: `${Math.max(spendRatio, 2)}%` }}
              />
            </div>
          </div>
        )}

        {/* net bulan ini */}
        <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3 text-sm">
          <span className="text-zinc-400">Net {monthLabel(y, m)}:</span>
          <span
            className={`tnum font-semibold ${net >= 0 ? "text-emerald-300" : "text-red-300"}`}
          >
            {net >= 0 ? "+" : "−"}
            {formatIDR(Math.abs(net))}
          </span>
        </div>
      </div>

      {/* PEMASUKAN / PENGELUARAN bulan ini */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-400">
              ↓
            </span>
            <p className="text-xs text-zinc-400">Pemasukan</p>
          </div>
          <p className="tnum mt-2 text-xl font-bold text-emerald-300">
            +{formatIDR(summary.income)}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500/15 text-xs font-bold text-red-400">
              ↑
            </span>
            <p className="text-xs text-zinc-400">Pengeluaran</p>
          </div>
          <p className="tnum mt-2 text-xl font-bold text-red-300">
            −{formatIDR(summary.expense)}
          </p>
        </div>
      </div>

      {/* CHIP DOMPET */}
      <div className="flex flex-wrap gap-2">
        {wallets.map((w) => (
          <div
            key={w.id}
            className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3.5 py-2"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                w.balance >= 0 ? "bg-emerald-400" : "bg-red-400"
              }`}
            />
            <span className="text-xs text-zinc-300">{w.name}</span>
            <span className="tnum text-xs font-semibold text-zinc-100">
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
      className="animate-pulse rounded-3xl border border-zinc-800 bg-zinc-900/40"
      style={{ height: h }}
    />
  );
}

function FullSkeleton() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-5 p-4 sm:p-6">
      <div className="h-10 animate-pulse rounded-xl bg-zinc-900/60" />
      <div className="h-56 animate-pulse rounded-3xl bg-zinc-900/60" />
      <div className="h-12 animate-pulse rounded-2xl bg-zinc-900/60" />
      <div className="h-64 animate-pulse rounded-2xl bg-zinc-900/60" />
    </main>
  );
}
