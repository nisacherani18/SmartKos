import { View, Text, StyleSheet, Image, Alert } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, PrimaryButton, Badge } from '@/components/ui/screen';
import { Colors } from '@/constants/smartkos';

export default function AdminDashboard() {
  const {
    user, logout, keluhan, pembayaran, gateScans, refreshData, supabaseConnected,
    getKamarStats, updateKeluhanStatus, approvePembayaran, rejectPembayaran,
  } = useApp();

  useFocusEffect(
    useCallback(() => {
      if (user?.role === 'pemilik') refreshData();
    }, [user, refreshData])
  );

  if (!user || user.role !== 'pemilik') {
    return (
      <Screen title="Admin" showBack backTo="/login">
        <Card>
          <Text style={styles.error}>Akses khusus pemilik kos.</Text>
          <PrimaryButton label="Ke Halaman Login" onPress={() => router.replace('/login')} />
        </Card>
      </Screen>
    );
  }

  const stats = getKamarStats();
  const keluhanBaru = keluhan.filter((k) => k.status === 'baru');
  const pembayaranMenunggu = pembayaran.filter((p) => p.status === 'menunggu');

  const handleApprove = async (id: string, nama: string) => {
    const err = await approvePembayaran(id);
    if (err) Alert.alert('Gagal', err);
    else Alert.alert('✅ Disetujui', `Pembayaran ${nama} disetujui`);
  };

  const handleReject = async (id: string, nama: string) => {
    const err = await rejectPembayaran(id);
    if (err) Alert.alert('Gagal', err);
    else Alert.alert('Ditolak', `Pembayaran ${nama} ditolak`);
  };

  return (
    <Screen title="🏠 Dashboard Admin" subtitle={`Halo, ${user.nama}`}>
      <Badge
        label={supabaseConnected ? '🟢 Backend Supabase aktif' : '🟡 Mode lokal (cek Supabase)'}
        tone={supabaseConnected ? 'success' : 'warning'}
      />

      <View style={styles.statsRow}>
        <View style={styles.stat}><Text style={styles.statNum}>{stats.total}</Text><Text style={styles.statLbl}>Total</Text></View>
        <View style={[styles.stat, styles.statAccent]}><Text style={[styles.statNum, { color: Colors.accent }]}>{stats.terisi}</Text><Text style={styles.statLbl}>Terisi</Text></View>
        <View style={[styles.stat, styles.statSuccess]}><Text style={[styles.statNum, { color: Colors.success }]}>{stats.kosong}</Text><Text style={styles.statLbl}>Kosong</Text></View>
      </View>

      <Card style={styles.menuCard}>
        <PrimaryButton label="🏠 Semua Kamar" onPress={() => router.push('/kamar')} />
        <PrimaryButton label="👥 Daftar Penghuni" onPress={() => router.push('/daftar-penghuni')} variant="secondary" />
        <PrimaryButton label="🔑 Booking Masuk" onPress={() => router.push('/admin-booking')} />
        <PrimaryButton label="🚪 QR Pintu Masuk" onPress={() => router.push('/qr-gate')} />
        <PrimaryButton label="📷 Scan QR Masuk" onPress={() => router.push('/scan-qr')} variant="success" />
      </Card>

      <Text style={styles.section}>📝 Keluhan Masuk ({keluhanBaru.length})</Text>
      {keluhanBaru.length === 0 ? (
        <Text style={styles.empty}>Belum ada keluhan baru</Text>
      ) : (
        keluhanBaru.map((item) => (
          <Card key={item.id}>
            <Text style={styles.name}>{item.penghuniNama} • {item.kamarKode}</Text>
            <Text style={styles.body}>{item.isi}</Text>
            <PrimaryButton label="✓ Diproses" onPress={() => updateKeluhanStatus(item.id, 'diproses')} variant="success" />
          </Card>
        ))
      )}

      <Text style={styles.section}>💰 Pembayaran Menunggu ({pembayaranMenunggu.length})</Text>
      {pembayaranMenunggu.length === 0 ? (
        <Text style={styles.empty}>Belum ada pembayaran menunggu</Text>
      ) : (
        pembayaranMenunggu.map((item) => (
          <Card key={item.id}>
            <Text style={styles.name}>{item.penghuniNama} • {item.kamarKode}</Text>
            <Text style={styles.body}>Bulan: {item.bulan} — Rp {item.jumlah.toLocaleString('id-ID')}</Text>
            <Badge label="⏳ Menunggu" tone="warning" />
            {item.buktiUri ? <Image source={{ uri: item.buktiUri }} style={styles.bukti} resizeMode="cover" /> : null}
            <View style={styles.row}>
              <PrimaryButton label="✓ Approve" onPress={() => handleApprove(item.id, item.penghuniNama)} variant="success" />
              <View style={{ width: 8 }} />
              <PrimaryButton label="✗ Tolak" onPress={() => handleReject(item.id, item.penghuniNama)} variant="danger" />
            </View>
          </Card>
        ))
      )}

      <PrimaryButton label="Keluar" onPress={() => { logout(); router.replace('/login'); }} variant="danger" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { textAlign: 'center', color: Colors.textMuted },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16, marginTop: 12 },
  stat: { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 14, alignItems: 'center', elevation: 2 },
  statAccent: { borderBottomWidth: 3, borderBottomColor: Colors.accent },
  statSuccess: { borderBottomWidth: 3, borderBottomColor: Colors.success },
  statNum: { fontSize: 24, fontWeight: '800', color: Colors.primary },
  statLbl: { fontSize: 12, color: Colors.textMuted },
  menuCard: { backgroundColor: '#f8faff' },
  section: { fontSize: 18, fontWeight: '700', color: Colors.primaryDark, marginTop: 8, marginBottom: 8 },
  empty: { color: Colors.textMuted, fontStyle: 'italic', marginBottom: 12 },
  name: { fontSize: 16, fontWeight: '700', color: Colors.primaryDark },
  body: { fontSize: 14, color: Colors.text, marginTop: 4, lineHeight: 20 },
  row: { flexDirection: 'row', marginTop: 8 },
  bukti: { width: '100%', height: 160, borderRadius: 12, marginTop: 10 },
});
