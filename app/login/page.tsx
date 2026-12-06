import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata = { title: "Login — Keuanganku" };

export default async function LoginPage() {
  // Password belum diset -> tampilkan petunjuk, jangan biarkan masuk
  if (!process.env.APP_PASSWORD) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">
          <h1 className="mb-2 text-lg font-semibold">Keuanganku</h1>
          <p className="text-sm text-zinc-400">
            <code className="rounded bg-zinc-800 px-1.5 py-0.5">APP_PASSWORD</code>{" "}
            belum diatur. Isi di file{" "}
            <code className="rounded bg-zinc-800 px-1.5 py-0.5">.env.local</code>{" "}
            lalu jalankan ulang server.
          </p>
        </div>
      </main>
    );
  }
  if (await isAuthed()) redirect("/");
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-xl font-bold text-emerald-400">
            Rp
          </span>
          <div>
            <h1 className="text-xl font-bold">Keuanganku</h1>
            <p className="mt-0.5 text-sm text-zinc-500">
              Masuk untuk melihat catatan keuanganmu
            </p>
          </div>
        </div>
        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-5">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
