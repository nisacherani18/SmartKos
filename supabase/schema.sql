-- Smart Kos — jalankan di Supabase SQL Editor

CREATE TABLE IF NOT EXISTS kamar (
  id TEXT PRIMARY KEY,
  kosan_id TEXT DEFAULT 'smart-1',
  kode TEXT NOT NULL,
  tipe TEXT NOT NULL,
  harga INTEGER NOT NULL,
  fasilitas TEXT[] DEFAULT '{}',
  status TEXT DEFAULT 'tersedia',
  keterangan TEXT,
  gambar TEXT
);

CREATE TABLE IF NOT EXISTS penghuni (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  telepon TEXT,
  password TEXT NOT NULL,
  kamar_id TEXT REFERENCES kamar(id),
  kosan_id TEXT DEFAULT 'smart-1',
  jenis_kelamin TEXT,
  tempat_kerja TEXT,
  kontak_darurat TEXT,
  status_menikah TEXT,
  status TEXT DEFAULT 'aktif',
  tanggal_masuk DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS keluhan (
  id TEXT PRIMARY KEY,
  penghuni_id TEXT,
  penghuni_nama TEXT NOT NULL,
  kamar_kode TEXT,
  isi TEXT NOT NULL,
  status TEXT DEFAULT 'baru',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pembayaran (
  id TEXT PRIMARY KEY,
  penghuni_id TEXT,
  penghuni_nama TEXT NOT NULL,
  kamar_kode TEXT,
  bulan TEXT NOT NULL,
  jumlah INTEGER NOT NULL,
  bukti_uri TEXT,
  catatan TEXT,
  status TEXT DEFAULT 'menunggu',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS booking (
  id TEXT PRIMARY KEY,
  kamar_id TEXT,
  kamar_kode TEXT,
  kosan_id TEXT DEFAULT 'smart-1',
  nama TEXT NOT NULL,
  telepon TEXT NOT NULL,
  email TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gate_scans (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  user_nama TEXT NOT NULL,
  role TEXT NOT NULL,
  waktu TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE kamar ENABLE ROW LEVEL SECURITY;
ALTER TABLE penghuni ENABLE ROW LEVEL SECURITY;
ALTER TABLE keluhan ENABLE ROW LEVEL SECURITY;
ALTER TABLE pembayaran ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking ENABLE ROW LEVEL SECURITY;
ALTER TABLE gate_scans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_all_kamar" ON kamar FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_penghuni" ON penghuni FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_keluhan" ON keluhan FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_pembayaran" ON pembayaran FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_booking" ON booking FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_gate_scans" ON gate_scans FOR ALL USING (true) WITH CHECK (true);
