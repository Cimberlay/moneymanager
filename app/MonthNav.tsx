import Link from "next/link";
import { monthLabel } from "@/lib/format";

/** Navigasi bulan: sticky, pill style, tombol export Excel */
export default function MonthNav({ y, m }: { y: number; m: number }) {
  const prev = m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 };
  const next = m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 };
  const now = new Date();
  const isCurrent = now.getFullYear() === y && now.getMonth() + 1 === m;
  return (
    <nav className="sticky top-2 z-10 flex items-center justify-between gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-1.5 backdrop-blur">
      <Link
        href={`/?y=${prev.y}&m=${prev.m}`}
        aria-label="Bulan sebelumnya"
        className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
      >
        ←
      </Link>
      <div className="flex items-center gap-2.5">
        <span className="text-sm font-semibold capitalize text-zinc-100">
          {monthLabel(y, m)}
        </span>
        {!isCurrent && (
          <Link
            href="/"
            className="rounded-full border border-zinc-700 px-2.5 py-0.5 text-[11px] text-zinc-400 transition-colors hover:border-zinc-500 hover:text-zinc-200"
          >
            Hari ini
          </Link>
        )}
      </div>
      <div className="flex items-center gap-1">
        <a
          href={`/api/export?y=${y}&m=${m}`}
          title="Unduh laporan Excel bulan ini"
          className="flex h-9 items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/25"
        >
          <span aria-hidden>⬇</span> Excel
        </a>
        <Link
          href={`/?y=${next.y}&m=${next.m}`}
          aria-label="Bulan berikutnya"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
        >
          →
        </Link>
      </div>
    </nav>
  );
}
