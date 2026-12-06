/** Util format Rupiah & tanggal (konteks Indonesia) */

export function formatIDR(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

/** "2026-12-06" -> "6 Des 2026" */
export function formatDateID(ymd: string): string {
  return new Date(`${ymd}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Label bulan: (2026, 12) -> "Desember 2026" */
export function monthLabel(y: number, m: number): string {
  return new Date(y, m - 1, 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
}

/** Hari ini dalam zona WIB, format YYYY-MM-DD (untuk default input date) */
export function todayWIB(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());
}

/** Bulan & tahun saat ini di WIB */
export function currentMonthWIB(): { y: number; m: number } {
  const [y, m] = todayWIB().split("-").map(Number);
  return { y, m };
}

/** Rentang tanggal [awal, akhir) sebuah bulan, format YYYY-MM-DD */
export function monthRange(y: number, m: number): { start: string; end: string } {
  const pad = (n: number) => String(n).padStart(2, "0");
  const startYm = `${y}-${pad(m)}-01`;
  const nextY = m === 12 ? y + 1 : y;
  const nextM = m === 12 ? 1 : m + 1;
  const endYm = `${nextY}-${pad(nextM)}-01`;
  return { start: startYm, end: endYm };
}
