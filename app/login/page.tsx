import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata = { title: "Login — Keuanganku" };

export default async function LoginPage() {
  // Password belum diset -> tampilkan petunjuk, jangan biarkan masuk
  if (!process.env.APP_PASSWORD) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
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
      <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <h1 className="mb-1 text-xl font-semibold">Keuanganku 💰</h1>
        <p className="mb-6 text-sm text-zinc-400">Masuk dengan password-mu.</p>
        <LoginForm />
      </div>
    </main>
  );
}
