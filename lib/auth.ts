import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "k_auth";
// Kunci tetap untuk HMAC; nilai cookie = HMAC(APP_PASSWORD). Tidak bisa dipalsukan
// tanpa mengetahui APP_PASSWORD.
const HMAC_KEY = "keuanganku-auth-v1";

function appPassword(): string {
  return process.env.APP_PASSWORD ?? "";
}

function authToken(): string {
  return createHmac("sha256", HMAC_KEY).update(appPassword()).digest("hex");
}

/** Apakah password yang dimasukkan cocok dengan APP_PASSWORD (timing-safe) */
export function passwordMatches(input: string): boolean {
  const expected = appPassword();
  if (!expected) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function isAuthed(): Promise<boolean> {
  if (!appPassword()) return false;
  const jar = await cookies();
  return jar.get(COOKIE_NAME)?.value === authToken();
}

/** Dipanggil di awal setiap Server Action — proteksi tulis data */
export async function requireAuth(): Promise<void> {
  if (!(await isAuthed())) {
    throw new Error("Unauthorized");
  }
}

export async function setAuthCookie(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, authToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30, // 30 hari
    path: "/",
  });
}

export async function clearAuthCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}
