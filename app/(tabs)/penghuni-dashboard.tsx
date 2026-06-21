import { View, Text, StyleSheet, Alert } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, PrimaryButton, Badge } from '@/components/ui/screen';
import { Colors, WIFI_INFO, formatRupiah } from '@/constants/smartkos';

export default function PenghuniDashboard() {
  const { user, logout, getTagihanReminder, kamar, refreshData } = useApp();

  useFocusEffect(
    useCallback(() => {
      if (user?.role === 'penghuni') refreshData();
    }, [user, refreshData])
  );

  if (!user || user.role !== 'penghuni') {
    return (
      <Screen title="Dashboard Penghuni" showBack backTo="/login">
        <Card>
          <Text style={styles.error}>Silakan login sebagai penghuni terlebih dahulu.</Text>
          <PrimaryButton label="Ke Halaman Login" onPress={() => router.replace('/login')} />
        </Card>
      </Screen>
    );
  }

  const reminder = getTagihanReminder(user.id);
  const room = kamar.find((k) => k.id === user.kamarId);

  const handleLogout = () => {
    Alert.alert('Keluar', 'Yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => { logout(); router.replace('/login'); } },
    ]);
  };

  return (
    <Screen title={`Halo, ${user.nama}! 👋`} subtitle="Dashboard pribadi • Smart Kos">
      <Card style={styles.profileCard}>
        <Text style={styles.profileLabel}>Profil Penghuni</Text>
        <Text style={styles.infoRow}>👤 {user.nama}</Text>
        <Text style={styles.infoRow}>🚪 {user.kamarKode ?? '-'}</Text>
        <Text style={styles.infoRow}>💰 {room ? formatRupiah(room.harga) : '-'}/bulan</Text>
        <Badge label="✅ Status Aktif" tone="success" />
      </Card>

      <Card style={styles.wifiCard}>
        <Text style={styles.wifiTitle}>📶 WiFi Kos</Text>
        <Text style={styles.infoRow}>Nama: {WIFI_INFO.nama}</Text>
        <Text style={styles.wifiPass}>Password: {WIFI_INFO.password}</Text>
      </Card>

      {reminder && (
        <Card style={styles.reminder}>
          <Text style={styles.reminderTitle}>⚠️ Pengingat Tagihan</Text>
          <Text style={styles.reminderText}>{reminder.message}</Text>
          <Text style={styles.reminderAmount}>{formatRupiah(reminder.jumlah)}</Text>
          <PrimaryButton label="Bayar Sekarang" onPress={() => router.push('/pembayaran')} variant="secondary" />
        </Card>
      )}

      <Text style={styles.menuTitle}>Menu Utama</Text>

      <Card style={styles.menuCard}>
        <Text style={styles.menuEmoji}>📝</Text>
        <Text style={styles.menuItem}>Keluhan</Text>
        <PrimaryButton label="Buka Keluhan" onPress={() => router.push('/keluhan')} />
      </Card>

      <Card style={styles.menuCard}>
        <Text style={styles.menuEmoji}>💰</Text>
        <Text style={styles.menuItem}>Cek Pembayaran</Text>
        <PrimaryButton label="Cek Pembayaran" onPress={() => router.push('/pembayaran')} />
      </Card>

      <Card style={styles.menuCard}>
        <Text style={styles.menuEmoji}>📷</Text>
        <Text style={styles.menuItem}>Scan QR Masuk</Text>
        <PrimaryButton label="Scan QR Masuk" onPress={() => router.push('/scan-qr')} variant="secondary" />
      </Card>

      <Card style={styles.menuCard}>
        <Text style={styles.menuEmoji}>🪪</Text>
        <Text style={styles.menuItem}>Kartu Penghuni</Text>
        <PrimaryButton label="Lihat Kartu" onPress={() => router.push('/qrcode')} />
      </Card>

      <PrimaryButton label="Keluar" onPress={handleLogout} variant="danger" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { textAlign: 'center', color: Colors.textMuted, marginBottom: 8 },
  profileCard: { backgroundColor: '#f0f4ff', borderWidth: 1, borderColor: '#c7d7ff' },
  profileLabel: { fontSize: 12, fontWeight: '700', color: Colors.primary, marginBottom: 8, textTransform: 'uppercase' },
  infoRow: { fontSize: 16, color: Colors.primaryDark, fontWeight: '600', marginTop: 4 },
  wifiCard: { backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#bbf7d0' },
  wifiTitle: { fontSize: 16, fontWeight: '700', color: Colors.success, marginBottom: 4 },
  wifiPass: { fontSize: 18, fontWeight: '800', color: Colors.primaryDark, marginTop: 6 },
  reminder: { backgroundColor: '#fff7ed', borderWidth: 1, borderColor: '#fed7aa' },
  reminderTitle: { fontSize: 16, fontWeight: '700', color: Colors.warning },
  reminderText: { fontSize: 14, color: Colors.text, marginTop: 6 },
  reminderAmount: { fontSize: 22, fontWeight: '800', color: Colors.primaryDark, marginVertical: 8 },
  menuTitle: { fontSize: 18, fontWeight: '700', color: Colors.primaryDark, marginBottom: 4 },
  menuCard: { alignItems: 'center' },
  menuEmoji: { fontSize: 36, marginBottom: 4 },
  menuItem: { fontSize: 17, fontWeight: '700', color: Colors.primaryDark, marginBottom: 4 },
});
