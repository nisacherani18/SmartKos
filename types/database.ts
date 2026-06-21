export type UserRole = 'pemilik' | 'penghuni';
export type KamarStatus = 'tersedia' | 'terisi';
export type KeluhanStatus = 'baru' | 'diproses' | 'selesai';
export type PembayaranStatus = 'menunggu' | 'disetujui' | 'ditolak';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';
export type JenisKelamin = 'Laki-laki' | 'Perempuan';
export type StatusMenikah = 'Belum Menikah' | 'Menikah';

export interface Kosan {
  id: string;
  nama: string;
  alamat: string;
  deskripsi: string;
  gambar: string;
  telepon: string;
}

export interface Kamar {
  id: string;
  kosanId: string;
  kode: string;
  tipe: string;
  harga: number;
  fasilitas: string[];
  status: KamarStatus;
  keterangan: string;
  gambar: string;
}

export interface Penghuni {
  id: string;
  nama: string;
  email: string;
  telepon: string;
  password: string;
  kamarId: string;
  kosanId: string;
  jenisKelamin: JenisKelamin;
  tempatKerja: string;
  kontakDarurat: string;
  statusMenikah: StatusMenikah;
  status: 'aktif' | 'menunggak';
  tanggalMasuk: string;
}

export interface Keluhan {
  id: string;
  penghuniId: string;
  penghuniNama: string;
  kamarKode: string;
  isi: string;
  status: KeluhanStatus;
  createdAt: string;
}

export interface Pembayaran {
  id: string;
  penghuniId: string;
  penghuniNama: string;
  kamarKode: string;
  bulan: string;
  jumlah: number;
  buktiUri?: string;
  catatan?: string;
  status: PembayaranStatus;
  createdAt: string;
}

export interface Booking {
  id: string;
  kamarId: string;
  kamarKode: string;
  kosanId: string;
  nama: string;
  telepon: string;
  email: string;
  status: BookingStatus;
  createdAt: string;
}

export interface GateScanLog {
  id: string;
  userId: string;
  userNama: string;
  role: UserRole;
  waktu: string;
}

export interface AuthUser {
  id: string;
  nama: string;
  email: string;
  role: UserRole;
  kamarId?: string;
  kamarKode?: string;
  kosanId?: string;
}

export interface AppData {
  penghuni: Penghuni[];
  keluhan: Keluhan[];
  pembayaran: Pembayaran[];
  booking: Booking[];
  gateScans: GateScanLog[];
}

export interface FaqItem {
  id: string;
  icon: string;
  title: string;
  summary: string;
  content: string;
}
