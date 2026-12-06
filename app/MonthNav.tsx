import Link from "next/link";
import { monthLabel } from "@/lib/format";

/** Navigasi bulan sebelumnya / berikutnya + kembali ke bulan ini */
export default function MonthNav({ y, m }: { y: number; m: number }) {
  const prev = m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 };
  const next = m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 };
  return (
    <nav className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-2">
      <Link
        href={`/?y=${prev.y}&m=${prev.m}`}
        className="rounded-lg px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800"
      >
        ← Sebelumnya
      </Link>
      <span className="text-sm font-medium capitalize">
        {monthLabel(y, m)}
      </span>
      <Link
        href={`/?y=${next.y}&m=${next.m}`}
        className="rounded-lg px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800"
      >
        Berikutnya →
      </Link>
    </nav>
  );
}
