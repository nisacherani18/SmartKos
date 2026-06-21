import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import {
  AuthUser,
  Booking,
  GateScanLog,
  JenisKelamin,
  Kamar,
  Keluhan,
  Kosan,
  Pembayaran,
  Penghuni,
  StatusMenikah,
} from '@/types/database';
import {
  GATE_QR_TOKEN,
  PEMILIK_EMAIL,
  PEMILIK_NAMA,
  PEMILIK_PASSWORD,
  SEED_KAMAR,
  SEED_KOSAN,
  SMART_KOSAN,
  generateId,
  getDueDayFromTanggalMasuk,
} from '@/constants/smartkos';
import { emptyAppData, loadAppData, saveAppData } from '@/lib/storage';
import { loadAuthSession, saveAuthSession } from '@/lib/session';
import {
  fetchAllData,
  insertBooking,
  insertGateScan,
  insertKeluhan,
  insertPembayaran,
  insertPenghuni,
  isSupabaseConfigured,
  updateKeluhanDb,
  updatePembayaranDb,
  testSupabaseConnection,
} from '@/lib/supabase-db';

type RegisterInput = {
  nama: string;
  email: string;
  telepon: string;
  password: string;
  kamarId: string;
  jenisKelamin: JenisKelamin;
  tempatKerja: string;
  kontakDarurat: string;
  statusMenikah: StatusMenikah;
  tanggalMasuk: string;
};

type BookingInput = {
  kamarId: string;
  nama: string;
  telepon: string;
  email: string;
};

type AppContextValue = {
  ready: boolean;
  user: AuthUser | null;
  kosan: Kosan[];
  kamar: Kamar[];
  penghuni: Penghuni[];
  keluhan: Keluhan[];
  pembayaran: Pembayaran[];
  booking: Booking[];
  gateScans: GateScanLog[];
  refreshData: () => Promise<void>;
  supabaseConnected: boolean;
  loginPemilik: (email: string, password: string) => Promise<string | null>;
  loginPenghuni: (email: string, password: string) => Promise<string | null>;
  registerPenghuni: (input: RegisterInput) => Promise<string | null>;
  logout: () => Promise<void>;
  submitKeluhan: (isi: string) => Promise<string | null>;
  updateKeluhanStatus: (id: string, status: Keluhan['status']) => Promise<void>;
  submitPembayaran: (bulan: string, jumlah: number, buktiUri: string, catatan: string) => Promise<string | null>;
  approvePembayaran: (id: string) => Promise<string | null>;
  rejectPembayaran: (id: string) => Promise<string | null>;
  submitBooking: (input: BookingInput) => Promise<string | null>;
  scanGateQR: (token: string) => Promise<string | null>;
  getKamarStats: () => { total: number; terisi: number; kosong: number };
  getTagihanReminder: (penghuniId: string) => { show: boolean; message: string; jumlah: number } | null;
  getPenghuniPembayaran: (penghuniId: string) => Pembayaran[];
};

const AppContext = createContext<AppContextValue | null>(null);

function getBulanSekarang() {
  return new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

function applyOccupied(kamar: Kamar[], penghuni: Penghuni[]) {
  const occupied = new Set(penghuni.map((p) => p.kamarId));
  return kamar.map((k) => ({ ...k, status: occupied.has(k.id) ? 'terisi' as const : 'tersedia' as const }));
}

function buildAuthUser(p: Penghuni, kamar: Kamar[]): AuthUser {
  const room = kamar.find((k) => k.id === p.kamarId);
  return {
    id: p.id,
    nama: p.nama,
    email: p.email,
    role: 'penghuni',
    kamarId: p.kamarId,
    kamarKode: room?.kode,
    kosanId: p.kosanId,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [kosan] = useState<Kosan[]>(SEED_KOSAN);
  const [kamar, setKamar] = useState<Kamar[]>(SEED_KAMAR);
  const [penghuni, setPenghuni] = useState<Penghuni[]>([]);
  const [keluhan, setKeluhan] = useState<Keluhan[]>([]);
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [booking, setBooking] = useState<Booking[]>([]);
  const [gateScans, setGateScans] = useState<GateScanLog[]>([]);
  const [supabaseConnected, setSupabaseConnected] = useState(false);

  const applyData = useCallback((data: {
    kamar: Kamar[];
    penghuni: Penghuni[];
    keluhan: Keluhan[];
    pembayaran: Pembayaran[];
    booking: Booking[];
    gateScans: GateScanLog[];
  }) => {
    setPenghuni(data.penghuni);
    setKeluhan(data.keluhan);
    setPembayaran(data.pembayaran);
    setBooking(data.booking);
    setGateScans(data.gateScans);
    setKamar(applyOccupied(data.kamar.length ? data.kamar : SEED_KAMAR, data.penghuni));
  }, []);

  const persistLocal = useCallback(async (data: typeof emptyAppData) => {
    await saveAppData(data);
  }, []);

  const refreshData = useCallback(async () => {
    const local = await loadAppData();

    if (isSupabaseConfigured) {
      try {
        const connected = await testSupabaseConnection();
        setSupabaseConnected(connected);

        if (connected) {
          const remote = await fetchAllData();
          if (remote) {
            applyData(remote);
            await persistLocal({
              penghuni: remote.penghuni,
              keluhan: remote.keluhan,
              pembayaran: remote.pembayaran,
              booking: remote.booking,
              gateScans: remote.gateScans,
            });
            return;
          }
        }
      } catch (e) {
        console.warn('Supabase fetch error, using local cache', e);
        setSupabaseConnected(false);
      }
    }

    applyData({
      kamar: applyOccupied(SEED_KAMAR, local.penghuni),
      penghuni: local.penghuni,
      keluhan: local.keluhan,
      pembayaran: local.pembayaran,
      booking: local.booking,
      gateScans: local.gateScans,
    });
  }, [applyData, persistLocal]);

  useEffect(() => {
    (async () => {
      await refreshData();
      const session = await loadAuthSession();
      if (session) {
        if (session.role === 'pemilik') {
          setUser(session);
        } else {
          const local = await loadAppData();
          const found = local.penghuni.find((p) => p.id === session.id);
          if (found) {
            const rooms = applyOccupied(SEED_KAMAR, local.penghuni);
            setUser(buildAuthUser(found, rooms));
          }
        }
      }
      setReady(true);
    })();
  }, [refreshData]);

  const setUserAndSave = useCallback(async (u: AuthUser | null) => {
    setUser(u);
    await saveAuthSession(u);
  }, []);

  const loginPemilik = useCallback(async (email: string, password: string) => {
    if (email.trim().toLowerCase() !== PEMILIK_EMAIL || password !== PEMILIK_PASSWORD) {
      return 'Email atau password pemilik salah';
    }
    const u: AuthUser = { id: 'pemilik-1', nama: PEMILIK_NAMA, email: PEMILIK_EMAIL, role: 'pemilik' };
    await setUserAndSave(u);
    return null;
  }, [setUserAndSave]);

  const loginPenghuni = useCallback(async (email: string, password: string) => {
    await refreshData();
    const local = await loadAppData();
    const found = local.penghuni.find(
      (p) => p.email.toLowerCase() === email.trim().toLowerCase() && p.password === password
    );
    if (!found) {
      return 'Akun tidak ditemukan. Daftar terlebih dahulu jika sudah menyewa kos.';
    }
    const rooms = applyOccupied(SEED_KAMAR, local.penghuni);
    await setUserAndSave(buildAuthUser(found, rooms));
    return null;
  }, [refreshData, setUserAndSave]);

  const registerPenghuni = useCallback(async (input: RegisterInput) => {
    const email = input.email.trim().toLowerCase();
    if (
      !input.nama || !email || !input.telepon || !input.password || !input.kamarId ||
      !input.jenisKelamin || !input.tempatKerja || !input.kontakDarurat || !input.statusMenikah ||
      !input.tanggalMasuk
    ) {
      return 'Semua field wajib diisi';
    }
    if (penghuni.some((p) => p.email === email)) return 'Email sudah terdaftar';

    const room = kamar.find((k) => k.id === input.kamarId);
    if (!room || room.status !== 'tersedia') return 'Kamar tidak tersedia';

    const newPenghuni: Penghuni = {
      id: generateId('penghuni'),
      nama: input.nama.trim(),
      email,
      telepon: input.telepon.trim(),
      password: input.password,
      kamarId: input.kamarId,
      kosanId: room.kosanId,
      jenisKelamin: input.jenisKelamin,
      tempatKerja: input.tempatKerja.trim(),
      kontakDarurat: input.kontakDarurat.trim(),
      statusMenikah: input.statusMenikah,
      status: 'aktif',
      tanggalMasuk: input.tanggalMasuk,
    };

    const nextPenghuni = [...penghuni, newPenghuni];
    const nextKamar = applyOccupied(kamar, nextPenghuni);
    setPenghuni(nextPenghuni);
    setKamar(nextKamar);
    await persistLocal({
      penghuni: nextPenghuni,
      keluhan,
      pembayaran,
      booking,
      gateScans,
    });

    try {
      if (isSupabaseConfigured) await insertPenghuni(newPenghuni);
    } catch (e) {
      console.warn('Supabase register sync failed', e);
    }

    await setUserAndSave(buildAuthUser(newPenghuni, nextKamar));
    return null;
  }, [penghuni, kamar, keluhan, pembayaran, booking, gateScans, persistLocal, setUserAndSave]);

  const logout = useCallback(async () => {
    await setUserAndSave(null);
  }, [setUserAndSave]);

  const submitKeluhan = useCallback(async (isi: string) => {
    if (!user || user.role !== 'penghuni') return 'Harus login sebagai penghuni';
    if (!isi.trim()) return 'Keluhan tidak boleh kosong';

    const entry: Keluhan = {
      id: generateId('keluhan'),
      penghuniId: user.id,
      penghuniNama: user.nama,
      kamarKode: user.kamarKode ?? '-',
      isi: isi.trim(),
      status: 'baru',
      createdAt: new Date().toISOString(),
    };

    const next = [entry, ...keluhan];
    setKeluhan(next);
    await persistLocal({ penghuni, keluhan: next, pembayaran, booking, gateScans });

    try {
      if (isSupabaseConfigured) await insertKeluhan(entry);
    } catch (e) {
      console.warn('Supabase keluhan sync failed', e);
    }
    return null;
  }, [user, keluhan, penghuni, pembayaran, booking, gateScans, persistLocal]);

  const updateKeluhanStatus = useCallback(async (id: string, status: Keluhan['status']) => {
    const next = keluhan.map((k) => (k.id === id ? { ...k, status } : k));
    setKeluhan(next);
    await persistLocal({ penghuni, keluhan: next, pembayaran, booking, gateScans });
    try {
      if (isSupabaseConfigured) await updateKeluhanDb(id, status);
    } catch (e) {
      console.warn('Supabase keluhan update failed', e);
    }
  }, [keluhan, penghuni, pembayaran, booking, gateScans, persistLocal]);

  const approvePembayaran = useCallback(async (id: string) => {
    const item = pembayaran.find((p) => p.id === id);
    if (!item) return 'Pembayaran tidak ditemukan';

    const next = pembayaran.map((p) => (p.id === id ? { ...p, status: 'disetujui' as const } : p));
    setPembayaran(next);
    await persistLocal({ penghuni, keluhan, pembayaran: next, booking, gateScans });

    try {
      if (isSupabaseConfigured) await updatePembayaranDb(id, 'disetujui');
    } catch (e) {
      console.warn('Supabase approve sync failed', e);
    }
    return null;
  }, [pembayaran, penghuni, keluhan, booking, gateScans, persistLocal]);

  const rejectPembayaran = useCallback(async (id: string) => {
    const item = pembayaran.find((p) => p.id === id);
    if (!item) return 'Pembayaran tidak ditemukan';

    const next = pembayaran.map((p) => (p.id === id ? { ...p, status: 'ditolak' as const } : p));
    setPembayaran(next);
    await persistLocal({ penghuni, keluhan, pembayaran: next, booking, gateScans });

    try {
      if (isSupabaseConfigured) await updatePembayaranDb(id, 'ditolak');
    } catch (e) {
      console.warn('Supabase reject sync failed', e);
    }
    return null;
  }, [pembayaran, penghuni, keluhan, booking, gateScans, persistLocal]);

  const submitPembayaran = useCallback(async (bulan: string, jumlah: number, buktiUri: string, catatan: string) => {
    if (!user || user.role !== 'penghuni') return 'Harus login sebagai penghuni';
    if (!buktiUri) return 'Upload foto bukti pembayaran';

    const entry: Pembayaran = {
      id: generateId('pembayaran'),
      penghuniId: user.id,
      penghuniNama: user.nama,
      kamarKode: user.kamarKode ?? '-',
      bulan,
      jumlah,
      buktiUri,
      catatan: catatan.trim(),
      status: 'menunggu',
      createdAt: new Date().toISOString(),
    };

    const next = [entry, ...pembayaran];
    setPembayaran(next);
    await persistLocal({ penghuni, keluhan, pembayaran: next, booking, gateScans });

    try {
      if (isSupabaseConfigured) await insertPembayaran(entry);
    } catch (e) {
      console.warn('Supabase pembayaran sync failed', e);
    }
    return null;
  }, [user, pembayaran, penghuni, keluhan, booking, gateScans, persistLocal]);

  const submitBooking = useCallback(async (input: BookingInput) => {
    const room = kamar.find((k) => k.id === input.kamarId);
    if (!room) return 'Kamar tidak ditemukan';
    if (!input.nama.trim() || !input.telepon.trim() || !input.email.trim()) {
      return 'Lengkapi data booking';
    }

    const entry: Booking = {
      id: generateId('booking'),
      kamarId: room.id,
      kamarKode: room.kode,
      kosanId: room.kosanId,
      nama: input.nama.trim(),
      telepon: input.telepon.trim(),
      email: input.email.trim().toLowerCase(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    try {
      if (isSupabaseConfigured) await insertBooking(entry);
    } catch (e) {
      console.warn('Supabase booking error', e);
    }

    const next = [entry, ...booking];
    setBooking(next);
    await persistLocal({ penghuni, keluhan, pembayaran, booking: next, gateScans });
    return null;
  }, [kamar, booking, penghuni, keluhan, pembayaran, gateScans, persistLocal]);

  const scanGateQR = useCallback(async (token: string) => {
    if (!user || (user.role !== 'penghuni' && user.role !== 'pemilik')) {
      return 'Hanya penghuni terdaftar dan pemilik kos yang bisa scan QR masuk';
    }
    if (token !== GATE_QR_TOKEN) {
      return 'QR Code tidak valid. Scan QR pintu masuk Smart yang resmi.';
    }

    const entry: GateScanLog = {
      id: generateId('scan'),
      userId: user.id,
      userNama: user.nama,
      role: user.role,
      waktu: new Date().toISOString(),
    };

    try {
      if (isSupabaseConfigured) await insertGateScan(entry);
    } catch (e) {
      console.warn('Supabase gate scan error', e);
    }

    const next = [entry, ...gateScans];
    setGateScans(next);
    await persistLocal({ penghuni, keluhan, pembayaran, booking, gateScans: next });
    return null;
  }, [user, gateScans, penghuni, keluhan, pembayaran, booking, persistLocal]);

  const getKamarStats = useCallback(() => {
    const total = kamar.length;
    const terisi = kamar.filter((k) => k.status === 'terisi').length;
    return { total, terisi, kosong: total - terisi };
  }, [kamar]);

  const getTagihanReminder = useCallback(
    (penghuniId: string) => {
      const tenant = penghuni.find((p) => p.id === penghuniId);
      if (!tenant) return null;
      const room = kamar.find((k) => k.id === tenant.kamarId);
      if (!room) return null;

      const now = new Date();
      const bulanIni = getBulanSekarang();
      const paymentThisMonth = pembayaran.find(
        (p) => p.penghuniId === penghuniId && p.bulan === bulanIni
      );
      if (paymentThisMonth?.status === 'disetujui') return null;
      if (paymentThisMonth?.status === 'menunggu') return null;

      const dueDay = getDueDayFromTanggalMasuk(tenant.tanggalMasuk);
      const daysUntilDue = dueDay - now.getDate();
      if (daysUntilDue > 7) return null;

      const message =
        daysUntilDue < 0
          ? `Tagihan ${bulanIni} terlambat ${Math.abs(daysUntilDue)} hari! (Jatuh tempo tgl ${dueDay})`
          : daysUntilDue === 0
            ? `Tagihan ${bulanIni} jatuh tempo hari ini! (Tgl ${dueDay})`
            : `Tagihan ${bulanIni} jatuh tempo ${daysUntilDue} hari lagi (Tgl ${dueDay})`;

      return { show: true, message, jumlah: room.harga };
    },
    [penghuni, kamar, pembayaran]
  );

  const getPenghuniPembayaran = useCallback(
    (penghuniId: string) => pembayaran.filter((p) => p.penghuniId === penghuniId),
    [pembayaran]
  );

  const value = useMemo(
    () => ({
      ready, user, kosan, kamar, penghuni, keluhan, pembayaran, booking, gateScans, supabaseConnected,
      refreshData, loginPemilik, loginPenghuni, registerPenghuni, logout,
      submitKeluhan, updateKeluhanStatus, submitPembayaran, approvePembayaran, rejectPembayaran,
      submitBooking, scanGateQR, getKamarStats, getTagihanReminder, getPenghuniPembayaran,
    }),
    [
      ready, user, kosan, kamar, penghuni, keluhan, pembayaran, booking, gateScans, supabaseConnected,
      refreshData, loginPemilik, loginPenghuni, registerPenghuni, logout,
      submitKeluhan, updateKeluhanStatus, submitPembayaran, approvePembayaran, rejectPembayaran,
      submitBooking, scanGateQR, getKamarStats, getTagihanReminder, getPenghuniPembayaran,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
