import Link from "next/link";
import { monthLabel } from "@/lib/format";

/** Navigasi bulan + tombol export Excel + bulan ini */
export default function MonthNav({ y, m }: { y: number; m: number }) {
  const prev = m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 };
  const next = m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 };
  const now = new Date();
  const isCurrent = now.getFullYear() === y && now.getMonth() + 1 === m;
  return (
    <nav className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-800 bg-zinc-900 p-2">
      <Link
        href={`/?y=${prev.y}&m=${prev.m}`}
        className="rounded-lg px-3 py-1.5 text-sm text-zinc-300 transition-colors hover:bg-zinc-800"
      >
        ← Sebelumnya
      </Link>
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium capitalize">{monthLabel(y, m)}</span>
        {!isCurrent && (
          <Link
            href="/"
            className="rounded-lg border border-zinc-700 px-2 py-0.5 text-xs text-zinc-400 transition-colors hover:border-zinc-500 hover:text-zinc-200"
          >
            Bulan ini
          </Link>
        )}
      </div>
      <div className="flex items-center gap-2">
        <a
          href={`/api/export?y=${y}&m=${m}`}
          className="rounded-lg border border-emerald-800 bg-emerald-900/30 px-3 py-1.5 text-sm text-emerald-300 transition-colors hover:bg-emerald-900/60"
          title="Unduh laporan bulan ini sebagai Excel"
        >
          ⬇ Excel
        </a>
        <Link
          href={`/?y=${next.y}&m=${next.m}`}
          className="rounded-lg px-3 py-1.5 text-sm text-zinc-300 transition-colors hover:bg-zinc-800"
        >
          Berikutnya →
        </Link>
      </div>
    </nav>
  );
}
