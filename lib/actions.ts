"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  clearAuthCookie,
  passwordMatches,
  requireAuth,
  setAuthCookie,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { transactions } from "@/lib/db/schema";

export type ActionState = { error?: string; ok?: boolean };

/** Login dengan APP_PASSWORD */
export async function loginAction(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const pw = String(formData.get("password") ?? "");
  if (!pw) return { error: "Masukkan password." };
  if (!passwordMatches(pw)) return { error: "Password salah." };
  await setAuthCookie();
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  await clearAuthCookie();
  redirect("/login");
}

/** "Rp 25.000" / "25000" -> 25000 ; invalid -> null */
function parseAmount(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isSafeInteger(n) && n > 0 && n <= 9_000_000_000_000 ? n : null;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Tambah transaksi baru */
export async function addTransactionAction(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireAuth();

  const type = String(formData.get("type") ?? "");
  if (type !== "expense" && type !== "income") {
    return { error: "Tipe transaksi tidak valid." };
  }

  const amount = parseAmount(String(formData.get("amount") ?? ""));
  if (amount === null) {
    return { error: "Nominal tidak valid (harus angka lebih dari 0)." };
  }

  const walletId = Number(formData.get("walletId"));
  if (!Number.isInteger(walletId) || walletId <= 0) {
    return { error: "Pilih dompet." };
  }

  const catRaw = String(formData.get("categoryId") ?? "");
  const categoryId =
    catRaw && Number.isInteger(Number(catRaw)) && Number(catRaw) > 0
      ? Number(catRaw)
      : null;

  const occurredAt = String(formData.get("occurredAt") ?? "");
  if (!DATE_RE.test(occurredAt)) {
    return { error: "Tanggal tidak valid." };
  }

  const note = String(formData.get("note") ?? "").trim() || null;

  const db = await getDb();
  await db.insert(transactions).values({
    type: type as "expense" | "income",
    amount,
    walletId,
    categoryId,
    note,
    occurredAt,
  });

  revalidatePath("/");
  return { ok: true };
}

/** Hapus transaksi berdasarkan id */
export async function deleteTransactionAction(formData: FormData): Promise<void> {
  await requireAuth();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;
  const db = await getDb();
  await db.delete(transactions).where(eqId(id));
  revalidatePath("/");
}

// helper kecil agar import eq tidak tersebar
import { eq } from "drizzle-orm";
function eqId(id: number) {
  return eq(transactions.id, id);
}
