import { FaqItem, Kosan, Kamar } from '@/types/database';

export const APP_NAME = 'Smart';
export const PEMILIK_EMAIL = 'admin@smart.id';
export const PEMILIK_PASSWORD = '1234';
export const PEMILIK_NAMA = 'Pemilik Smart Kos';

export const WHATSAPP_CS = '6281912182005';
export const WHATSAPP_MESSAGE =
  'Halo Smart Kos, saya butuh bantuan terkait aplikasi Smart. Mohon bantuannya, terima kasih.';

export const GATE_QR_TOKEN = 'SMART-GATE-2026';
export const KOSAN_ID = 'smart-1';

export const WIFI_INFO = {
  nama: 'Smart Kos WiFi',
  password: 'SmartKos2026',
};

export const BANK_TRANSFER = {
  bank: 'BNI',
  nama: 'Nisa Cherani Sutansyah',
  rekening: '1123201242',
};

export const KOSAN_MAPS = {
  latitude: -6.1106,
  longitude: 106.1503,
  label: 'Smart Kos Serang',
};

const ROOM_IMAGES = [
  'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80',
  'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800&q=80',
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
  'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=800&q=80',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80',
  'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80',
];

const TIPE_LIST = [
  { tipe: 'Standar', harga: 850000, fasilitas: ['Kasur', 'Lemari', 'WiFi', 'Kamar Mandi Dalam'] },
  { tipe: 'Deluxe', harga: 1000000, fasilitas: ['AC', 'WiFi', 'Lemari', 'Kamar Mandi Dalam'] },
  { tipe: 'Premium', harga: 1200000, fasilitas: ['AC', 'TV', 'WiFi', 'Kamar Mandi Dalam', 'Meja Kerja'] },
];

export const SMART_KOSAN: Kosan = {
  id: KOSAN_ID,
  nama: 'Smart',
  alamat: 'Serang, Banten',
  deskripsi:
    'Smart Kos adalah hunian nyaman dengan 30 kamar dalam satu bangunan. ' +
    'Dikelola langsung oleh pemilik kos dengan sistem digital untuk pembayaran, keluhan, dan keamanan QR masuk.',
  gambar: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80',
  telepon: '081912182005',
};

export const SEED_KOSAN: Kosan[] = [SMART_KOSAN];

function buildRooms(): Kamar[] {
  return Array.from({ length: 30 }, (_, i) => {
    const num = String(i + 1).padStart(2, '0');
    const spec = TIPE_LIST[i % TIPE_LIST.length];
    const lantai = Math.ceil((i + 1) / 10);
    return {
      id: `kamar-${num}`,
      kosanId: KOSAN_ID,
      kode: `Smart Room ${num}`,
      tipe: spec.tipe,
      harga: spec.harga,
      fasilitas: spec.fasilitas,
      status: i < 8 ? 'terisi' : 'tersedia',
      keterangan: `${spec.tipe} — Lantai ${lantai}, kamar rapi dengan ventilasi baik.`,
      gambar: ROOM_IMAGES[i % ROOM_IMAGES.length],
    };
  });
}

export const SEED_KAMAR: Kamar[] = buildRooms();

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'login',
    icon: '🔐',
    title: 'Bagaimana cara login dashboard?',
    summary: 'Panduan masuk sebagai pemilik kos atau penghuni.',
    content:
      '1. Buka tab Login.\n\n2. Pilih Penghuni (sudah sewa) atau Pemilik Kos.\n\n3. Masukkan email & password.\n\n4. Penghuni baru? Daftar dulu, pilih Smart Room, isi tanggal masuk kos.\n\n5. Setelah login, masuk ke dashboard sesuai peran.',
  },
  {
    id: 'verifikasi',
    icon: '🪪',
    title: 'Mengapa saya harus verifikasi akun dan identitas?',
    summary: 'Alasan verifikasi data penghuni.',
    content:
      'Verifikasi diperlukan untuk keamanan kos, validasi pembayaran, QR masuk, dan kontak darurat. Data hanya diakses pemilik kos.',
  },
  {
    id: 'lupa-password',
    icon: '🔑',
    title: 'Bagaimana kalau lupa password?',
    summary: 'Langkah reset password.',
    content:
      'Hubungi CS via WhatsApp di tab Bantuan. Sertakan nama, email, dan nomor kamar. Tim akan verifikasi dengan pemilik kos.',
  },
  {
    id: 'booking',
    icon: '🔑',
    title: 'Bagaimana cara booking kamar?',
    summary: 'Panduan booking tanpa login.',
    content: 'Beranda → Booking → pilih Smart Room tersedia → isi data → kirim. Pemilik kos akan menghubungi Anda.',
  },
  {
    id: 'qr',
    icon: '📷',
    title: 'Bagaimana cara scan QR masuk?',
    summary: 'Panduan QR pintu masuk.',
    content: 'Login → Dashboard → Scan QR Masuk → arahkan ke QR di pintu Smart Kos. Hanya penghuni & pemilik yang bisa scan.',
  },
];

export const Colors = {
  primary: '#4f7cff',
  primaryDark: '#2b3a67',
  background: '#eef4ff',
  card: '#ffffff',
  text: '#1a2340',
  textMuted: '#6b7a99',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  accent: '#7c3aed',
};

export function formatRupiah(amount: number) {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getDueDayFromTanggalMasuk(tanggalMasuk: string): number {
  return new Date(tanggalMasuk).getDate();
}
