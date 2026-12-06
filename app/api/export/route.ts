import { and, asc, gte, lt, eq } from "drizzle-orm";
import ExcelJS from "exceljs";
import { getDb } from "@/lib/db";
import { transactions, wallets, categories } from "@/lib/db/schema";
import { monthRange, monthLabel } from "@/lib/format";
import { requireAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Export transaksi satu bulan ke file Excel (.xlsx).
 * GET /api/export?y=2026&m=12  -> laporan-bulanan-2026-12.xlsx
 * Wajib login (cookie k_auth).
 */

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export async function GET(request: Request) {
  await requireAuth();

  const url = new URL(request.url);
  const y = Number(url.searchParams.get("y"));
  const m = Number(url.searchParams.get("m"));
  if (!Number.isInteger(y) || y < 2000 || y > 2100 ||
      !Number.isInteger(m) || m < 1 || m > 12) {
    return Response.json({ error: "Parameter y/m tidak valid" }, { status: 400 });
  }

  const db = await getDb();
  const { start, end } = monthRange(y, m);

  const rows = await db
    .select({
      id: transactions.id,
      type: transactions.type,
      amount: transactions.amount,
      note: transactions.note,
      occurredAt: transactions.occurredAt,
      categoryName: categories.name,
      walletName: wallets.name,
    })
    .from(transactions)
    .innerJoin(wallets, eq(transactions.walletId, wallets.id))
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(and(gte(transactions.occurredAt, start), lt(transactions.occurredAt, end)))
    .orderBy(asc(transactions.occurredAt), asc(transactions.id));

  // ---- Bangun workbook ----
  const wb = new ExcelJS.Workbook();
  wb.creator = "Keuanganku";
  const ws = wb.addWorksheet(`${MONTH_NAMES[m - 1]} ${y}`);

  // Judul
  ws.mergeCells("A1:F1");
  const title = ws.getCell("A1");
  title.value = `Laporan Keuangan — ${monthLabel(y, m)}`;
  title.font = { bold: true, size: 14 };
  title.alignment = { horizontal: "center" };
  ws.mergeCells("A2:F2");
  const sub = ws.getCell("A2");
  sub.value = "Keuanganku — dicetak otomatis dari moneymanager-rho.vercel.app";
  sub.font = { size: 10, color: { argb: "FF888888" } };
  sub.alignment = { horizontal: "center" };

  // Header tabel
  const headerRow = ws.addRow([]);
  headerRow.values = ["No", "Tanggal", "Tipe", "Kategori", "Dompet", "Catatan", "Nominal (Rp)"];
  // (values di-set setelah addRow kosong supaya style per-cell gampang)
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF18181B" }, // zinc-900
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });
  ws.getRow(3).height = 22;

  let totalIncome = 0;
  let totalExpense = 0;
  rows.forEach((tx, i) => {
    const isIncome = tx.type === "income";
    if (isIncome) totalIncome += tx.amount;
    else totalExpense += tx.amount;
    ws.addRow([
      i + 1,
      new Date(`${tx.occurredAt}T00:00:00`),
      isIncome ? "Pemasukan" : "Pengeluaran",
      tx.categoryName ?? "Tanpa kategori",
      tx.walletName,
      tx.note ?? "",
      tx.amount,
    ]);
  });

  const lastDataRow = 3 + rows.length;
  // format kolom tanggal & nominal untuk semua baris data
  for (let r = 4; r <= lastDataRow; r++) {
    ws.getCell(`B${r}`).numFmt = "DD/MM/YYYY";
    ws.getCell(`G${r}`).numFmt = "#,##0";
    const tipeCell = ws.getCell(`C${r}`);
    tipeCell.font = {
      color: { argb: ws.getCell(`C${r}`).value === "Pemasukan" ? "FF059669" : "FFDC2626" },
    };
  }

  // Baris ringkasan
  ws.addRow([]);
  const rowIncome = ws.addRow(["", "", "", "", "", "Total Pemasukan", totalIncome]);
  rowIncome.getCell(6).font = { bold: true };
  rowIncome.getCell(7).numFmt = "#,##0";
  rowIncome.getCell(7).font = { bold: true, color: { argb: "FF059669" } };
  const rowExpense = ws.addRow(["", "", "", "", "", "Total Pengeluaran", totalExpense]);
  rowExpense.getCell(6).font = { bold: true };
  rowExpense.getCell(7).numFmt = "#,##0";
  rowExpense.getCell(7).font = { bold: true, color: { argb: "FFDC2626" } };
  const rowNet = ws.addRow(["", "", "", "", "", "Selisih (Net)", totalIncome - totalExpense]);
  rowNet.getCell(6).font = { bold: true };
  rowNet.getCell(7).numFmt = "#,##0";
  rowNet.getCell(7).font = {
    bold: true,
    color: { argb: totalIncome - totalExpense >= 0 ? "FF059669" : "FFDC2626" },
  };

  // Lebar kolom
  ws.columns = [
    { width: 5 },   // No
    { width: 12 },  // Tanggal
    { width: 14 },  // Tipe
    { width: 20 },  // Kategori
    { width: 16 },  // Dompet
    { width: 30 },  // Catatan
    { width: 16 },  // Nominal
  ];

  // Border tipis untuk tabel utama
  const thin = { style: "thin" as const, color: { argb: "FFDDDDDD" } };
  for (let r = 3; r <= lastDataRow; r++) {
    for (let c = 1; c <= 7; c++) {
      ws.getRow(r).getCell(c).border = {
        top: thin, bottom: thin, left: thin, right: thin,
      };
    }
  }

  const buffer = await wb.xlsx.writeBuffer();
  return new Response(buffer as ArrayBuffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="laporan-keuangan-${y}-${String(m).padStart(2, "0")}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
