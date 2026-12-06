# Keuanganku 💰

Aplikasi catat pemasukan & pengeluaran harian. Next.js 16 (App Router) + Drizzle ORM + PostgreSQL.

## Fitur

- **Catat transaksi** — pengeluaran/pemasukan dengan nominal, dompet, kategori, catatan, tanggal
- **Multi-dompet** — Kas, Rekening Bank, E-Wallet, dengan saldo berjalan masing-masing
- **Ringkasan bulanan** — total pemasukan, pengeluaran, selisih (net)
- **Navigasi per bulan** — lihat data bulan sebelumnya/berikutnya
- **Rincian per kategori** — bar pengeluaran per kategori
- **Login password** — satu password via env var `APP_PASSWORD` (cookie HMAC, 30 hari)
- Format Rupiah & tanggal Indonesia (WIB)

## Menjalankan lokal

```bash
npm install
# Set password login (WAJIB):
#   edit .env.local -> APP_PASSWORD=passwordmu
npm run dev
```

Buka http://localhost:3000. Tanpa `DATABASE_URL`, aplikasi otomatis pakai
**PGlite** (Postgres WASM, data disimpan di `./data/pgdata`) — tidak perlu
install Postgres. Migrasi + seed (3 dompet, 12 kategori) berjalan otomatis saat
server pertama kali connect.

## Deploy ke Vercel (gratis)

1. **Database**: buat akun di [neon.tech](https://neon.tech) (free tier: 1 GB,
   tanpa kartu kredit). Salin connection string (`postgresql://...`).
2. **Push ke GitHub**: `git remote add origin <url-mu> && git push -u main`
3. **Import ke Vercel**: [vercel.com/new](https://vercel.com/new) → pilih repo.
4. **Environment variables** (Vercel → Project → Settings → Environment Variables):
   - `APP_PASSWORD` — password login-mu
   - `DATABASE_URL` — connection string Neon
5. **Jalankan migrasi** ke Neon (sekali, dari komputer ini):
   ```bash
   DATABASE_URL="postgresql://..." npx drizzle-kit migrate
   ```
   Atau lewat Neon dashboard → SQL editor → paste isi `drizzle/0000_*.sql`.
   Seed dompet/kategori otomatis dilakukan oleh aplikasi saat tabel kosong
   (hanya di mode lokal; di produksi jalankan seed di SQL editor Neon).
6. Deploy → aplikasi online 24/7 dengan HTTPS.

## Struktur

```
app/                 halaman (login + dashboard)
lib/db/schema.ts     tabel: wallets, categories, transactions
lib/db.ts            koneksi DB (PGlite lokal / Neon HTTP di Vercel)
lib/queries.ts       query read (ringkasan, transaksi, saldo)
lib/actions.ts       server action (login, tambah/hapus transaksi)
lib/auth.ts          proteksi password (cookie HMAC)
drizzle/             file migrasi SQL
```

## Catatan teknis

- Nominal disimpan `bigint` (Rupiah penuh, tanpa sen).
- Semua server action memverifikasi auth (`requireAuth`) — tidak bisa ditulis
  via POST langsung tanpa cookie valid.
- Driver Neon HTTP (serverless) dipilih karena Vercel Functions tidak
  menyimpan pool koneksi TCP antar request.
