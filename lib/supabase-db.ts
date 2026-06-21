import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  Booking,
  GateScanLog,
  Kamar,
  Keluhan,
  Pembayaran,
  Penghuni,
} from '@/types/database';
import { SEED_KAMAR } from '@/constants/smartkos';

function mapPenghuni(row: Record<string, unknown>): Penghuni {
  return {
    id: row.id as string,
    nama: row.nama as string,
    email: row.email as string,
    telepon: row.telepon as string,
    password: row.password as string,
    kamarId: row.kamar_id as string,
    kosanId: row.kosan_id as string,
    jenisKelamin: row.jenis_kelamin as Penghuni['jenisKelamin'],
    tempatKerja: row.tempat_kerja as string,
    kontakDarurat: row.kontak_darurat as string,
    statusMenikah: row.status_menikah as Penghuni['statusMenikah'],
    status: row.status as Penghuni['status'],
    tanggalMasuk: row.tanggal_masuk
      ? String(row.tanggal_masuk).includes('T')
        ? String(row.tanggal_masuk)
        : `${row.tanggal_masuk}T00:00:00`
      : new Date().toISOString(),
  };
}

function mapKamar(row: Record<string, unknown>): Kamar {
  return {
    id: row.id as string,
    kosanId: row.kosan_id as string,
    kode: row.kode as string,
    tipe: row.tipe as string,
    harga: row.harga as number,
    fasilitas: (row.fasilitas as string[]) ?? [],
    status: row.status as Kamar['status'],
    keterangan: row.keterangan as string,
    gambar: row.gambar as string,
  };
}

function mapKeluhan(row: Record<string, unknown>): Keluhan {
  return {
    id: row.id as string,
    penghuniId: row.penghuni_id as string,
    penghuniNama: row.penghuni_nama as string,
    kamarKode: row.kamar_kode as string,
    isi: row.isi as string,
    status: row.status as Keluhan['status'],
    createdAt: row.created_at as string,
  };
}

function mapPembayaran(row: Record<string, unknown>): Pembayaran {
  return {
    id: row.id as string,
    penghuniId: row.penghuni_id as string,
    penghuniNama: row.penghuni_nama as string,
    kamarKode: row.kamar_kode as string,
    bulan: row.bulan as string,
    jumlah: row.jumlah as number,
    buktiUri: row.bukti_uri as string | undefined,
    catatan: row.catatan as string | undefined,
    status: row.status as Pembayaran['status'],
    createdAt: row.created_at as string,
  };
}

function mapBooking(row: Record<string, unknown>): Booking {
  return {
    id: row.id as string,
    kamarId: row.kamar_id as string,
    kamarKode: row.kamar_kode as string,
    kosanId: row.kosan_id as string,
    nama: row.nama as string,
    telepon: row.telepon as string,
    email: row.email as string,
    status: row.status as Booking['status'],
    createdAt: row.created_at as string,
  };
}

function mapGateScan(row: Record<string, unknown>): GateScanLog {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    userNama: row.user_nama as string,
    role: row.role as GateScanLog['role'],
    waktu: row.waktu as string,
  };
}

export async function fetchAllData() {
  const sb = getSupabase();
  if (!sb) return null;

  const [kamarRes, penghuniRes, keluhanRes, pembayaranRes, bookingRes, scanRes] = await Promise.all([
    sb.from('kamar').select('*').order('kode'),
    sb.from('penghuni').select('*').order('created_at', { ascending: false }),
    sb.from('keluhan').select('*').order('created_at', { ascending: false }),
    sb.from('pembayaran').select('*').order('created_at', { ascending: false }),
    sb.from('booking').select('*').order('created_at', { ascending: false }),
    sb.from('gate_scans').select('*').order('waktu', { ascending: false }),
  ]);

  if (kamarRes.error) {
    console.warn('kamar fetch:', kamarRes.error.message);
    if (kamarRes.error.message.includes('does not exist')) return null;
    throw kamarRes.error;
  }

  let kamar = (kamarRes.data ?? []).map(mapKamar);
  if (kamar.length === 0) {
    await seedKamar(sb);
    const retry = await sb.from('kamar').select('*').order('kode');
    kamar = (retry.data ?? []).map(mapKamar);
  }

  const penghuni = penghuniRes.error ? [] : (penghuniRes.data ?? []).map(mapPenghuni);
  if (penghuniRes.error) console.warn('penghuni fetch:', penghuniRes.error.message);

  const occupied = new Set(penghuni.map((p) => p.kamarId));
  kamar = kamar.map((k) => ({
    ...k,
    status: occupied.has(k.id) ? 'terisi' as const : 'tersedia' as const,
  }));

  return {
    kamar,
    penghuni,
    keluhan: keluhanRes.error ? [] : (keluhanRes.data ?? []).map(mapKeluhan),
    pembayaran: pembayaranRes.error ? [] : (pembayaranRes.data ?? []).map(mapPembayaran),
    booking: bookingRes.error ? [] : (bookingRes.data ?? []).map(mapBooking),
    gateScans: scanRes.error ? [] : (scanRes.data ?? []).map(mapGateScan),
  };
}

export async function testSupabaseConnection(): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const { error } = await sb.from('kamar').select('id').limit(1);
  return !error;
}

async function seedKamar(sb: NonNullable<ReturnType<typeof getSupabase>>) {
  const rows = SEED_KAMAR.map((k) => ({
    id: k.id,
    kosan_id: k.kosanId,
    kode: k.kode,
    tipe: k.tipe,
    harga: k.harga,
    fasilitas: k.fasilitas,
    status: k.status,
    keterangan: k.keterangan,
    gambar: k.gambar,
  }));
  await sb.from('kamar').upsert(rows);
}

export async function insertPenghuni(p: Penghuni) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('penghuni').insert({
    id: p.id,
    nama: p.nama,
    email: p.email,
    telepon: p.telepon,
    password: p.password,
    kamar_id: p.kamarId,
    kosan_id: p.kosanId,
    jenis_kelamin: p.jenisKelamin,
    tempat_kerja: p.tempatKerja,
    kontak_darurat: p.kontakDarurat,
    status_menikah: p.statusMenikah,
    status: p.status,
    tanggal_masuk: p.tanggalMasuk.split('T')[0],
  });
  if (error) throw error;
  await sb.from('kamar').update({ status: 'terisi' }).eq('id', p.kamarId);
}

export async function insertKeluhan(k: Keluhan) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('keluhan').insert({
    id: k.id,
    penghuni_id: k.penghuniId,
    penghuni_nama: k.penghuniNama,
    kamar_kode: k.kamarKode,
    isi: k.isi,
    status: k.status,
    created_at: k.createdAt,
  });
  if (error) throw error;
}

export async function updateKeluhanDb(id: string, status: Keluhan['status']) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('keluhan').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function insertPembayaran(p: Pembayaran) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('pembayaran').insert({
    id: p.id,
    penghuni_id: p.penghuniId,
    penghuni_nama: p.penghuniNama,
    kamar_kode: p.kamarKode,
    bulan: p.bulan,
    jumlah: p.jumlah,
    bukti_uri: p.buktiUri,
    catatan: p.catatan,
    status: p.status,
    created_at: p.createdAt,
  });
  if (error) throw error;
}

export async function updatePembayaranDb(id: string, status: Pembayaran['status']) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('pembayaran').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function insertBooking(b: Booking) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('booking').insert({
    id: b.id,
    kamar_id: b.kamarId,
    kamar_kode: b.kamarKode,
    kosan_id: b.kosanId,
    nama: b.nama,
    telepon: b.telepon,
    email: b.email,
    status: b.status,
    created_at: b.createdAt,
  });
  if (error) throw error;
}

export async function insertGateScan(s: GateScanLog) {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from('gate_scans').insert({
    id: s.id,
    user_id: s.userId,
    user_nama: s.userNama,
    role: s.role,
    waktu: s.waktu,
  });
  if (error) throw error;
}

export { isSupabaseConfigured };
