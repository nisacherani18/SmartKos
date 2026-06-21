# Panduan Menghubungkan SmartKos ke Supabase

Ikuti langkah-langkah ini **berurutan**. Data akan tersimpan di cloud Supabase, bukan asal-asalan di HP.

---

## Langkah 1 — Buat Project Supabase (Gratis)

1. Buka [https://supabase.com](https://supabase.com) dan buat akun.
2. Klik **New Project**.
3. Isi nama project: `SmartKos`.
4. Buat password database (simpan di tempat aman).
5. Pilih region terdekat (Singapore recommended).
6. Tunggu project selesai dibuat (~2 menit).

---

## Langkah 2 — Ambil API Keys

1. Di dashboard Supabase, buka **Project Settings** (ikon gear).
2. Klik menu **API**.
3. Copy dua nilai ini:
   - **Project URL** → contoh: `https://abcdefgh.supabase.co`
   - **anon public key** → string panjang `eyJhbG...`

---

## Langkah 3 — Setup Environment di SmartKos

1. Di folder project SmartKos, copy file `.env.example` menjadi `.env`:

```bash
copy .env.example .env
```

2. Isi `.env` dengan URL dan key dari Langkah 2:

```
EXPO_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
```

3. **Restart** Expo setelah mengubah `.env`:

```bash
npx expo start -c
```

---

## Langkah 4 — Buat Tabel Database

1. Di Supabase Dashboard, buka **SQL Editor**.
2. Klik **New Query**.
3. Copy seluruh isi file `supabase/schema.sql` dari project SmartKos.
4. Klik **Run**.
5. Pastikan tidak ada error — semua tabel terbuat.

---

## Langkah 5 — Buat Storage untuk Foto Bukti Bayar

1. Supabase Dashboard → **Storage**.
2. Klik **New bucket**.
3. Nama: `payment-proofs`.
4. Public bucket: **OFF** (private lebih aman).
5. Buat policy agar penghuni bisa upload dan pemilik bisa baca.

---

## Langkah 6 — Seed Data Kosan & Kamar

Di SQL Editor, jalankan contoh insert:

```sql
INSERT INTO kosan (nama, alamat, deskripsi, gambar, telepon) VALUES
('SmartKos Melati', 'Jl. Melati No. 12, Jakarta Selatan', 'Kos nyaman dekat kampus', 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', '081234567890');

INSERT INTO kamar (kosan_id, kode, tipe, harga, fasilitas, status, keterangan, gambar)
SELECT id, 'A01', 'Standar', 1000000, ARRAY['Kasur','WiFi','Kamar Mandi Dalam'], 'tersedia', 'Kamar lantai 1', 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800'
FROM kosan WHERE nama = 'SmartKos Melati';
```

Ulangi untuk setiap kamar/kosan yang Anda punya.

---

## Langkah 7 — Buat Akun Pemilik Kos

1. Supabase Dashboard → **Authentication** → **Users**.
2. Klik **Add user** → email: `admin@smartkos.id`, password: `1234`.
3. Di SQL Editor, insert profile pemilik:

```sql
INSERT INTO profiles (id, role, nama, email)
SELECT id, 'pemilik', 'Pemilik SmartKos', email
FROM auth.users WHERE email = 'admin@smartkos.id';
```

---

## Langkah 8 — Aktifkan di Aplikasi

File `lib/supabase.ts` sudah siap. Setelah `.env` diisi:

- `isSupabaseConfigured` akan `true`
- Client Supabase otomatis connect
- Langkah berikutnya: ganti fungsi di `contexts/AppContext.tsx` dari AsyncStorage ke Supabase queries

**Saat ini** app masih pakai AsyncStorage sebagai fallback offline. Setelah Supabase setup, data penghuni/keluhan/pembayaran akan sync ke cloud.

---

## Checklist Verifikasi

- [ ] Project Supabase aktif
- [ ] `.env` berisi URL + anon key
- [ ] `schema.sql` sudah di-run
- [ ] Bucket `payment-proofs` sudah dibuat
- [ ] Akun pemilik sudah ada di auth.users + profiles
- [ ] `npx expo start -c` tanpa error

---

## Butuh Bantuan?

Hubungi CS via WhatsApp di tab Beranda, atau buka issue di repository project Anda.
