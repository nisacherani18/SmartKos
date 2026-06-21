import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, Image, TouchableOpacity } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, PrimaryButton, Badge } from '@/components/ui/screen';
import { Colors, formatRupiah, BANK_TRANSFER } from '@/constants/smartkos';

function getBulanSekarang() {
  return new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

export default function PembayaranScreen() {
  const { user, kamar, submitPembayaran, getPenghuniPembayaran, refreshData } = useApp();
  const [catatan, setCatatan] = useState('');
  const [buktiUri, setBuktiUri] = useState('');

  const room = kamar.find((k) => k.id === user?.kamarId);
  const riwayat = user ? getPenghuniPembayaran(user.id) : [];
  const bulanIni = getBulanSekarang();

  useFocusEffect(
    useCallback(() => {
      if (user?.role === 'penghuni') refreshData();
    }, [user, refreshData])
  );

  const pendingThisMonth = riwayat.find((r) => r.bulan === bulanIni && r.status === 'menunggu');
  const approvedThisMonth = riwayat.find((r) => r.bulan === bulanIni && r.status === 'disetujui');

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Izin ditolak', 'Akses galeri diperlukan untuk upload bukti');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setBuktiUri(result.assets[0].uri);
    }
  };

  const kirim = async () => {
    if (!room) return;
    const error = await submitPembayaran(bulanIni, room.harga, buktiUri, catatan);
    if (error) {
      Alert.alert('Gagal', error);
      return;
    }
    Alert.alert('Sukses', 'Bukti pembayaran terkirim! Menunggu konfirmasi admin.', [
      { text: 'OK', onPress: () => router.replace('/penghuni-dashboard') },
    ]);
    setCatatan('');
    setBuktiUri('');
  };

  const statusTone = (status: string) => {
    if (status === 'disetujui') return 'success' as const;
    if (status === 'ditolak') return 'danger' as const;
    return 'warning' as const;
  };

  const statusLabel = (status: string) => {
    if (status === 'disetujui') return '✅ Disetujui';
    if (status === 'ditolak') return '❌ Ditolak';
    return '⏳ Menunggu Konfirmasi';
  };

  if (!user || user.role !== 'penghuni') {
    return (
      <Screen title="💰 Pembayaran" showBack>
        <Card>
          <PrimaryButton label="Login sebagai penghuni" onPress={() => router.replace('/login')} />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen title="💰 Cek Pembayaran" subtitle={`Tagihan kamar ${user.kamarKode}`} showBack backTo="/penghuni-dashboard">
      <Card style={styles.bankCard}>
        <Text style={styles.bankTitle}>🏦 Transfer ke Rekening</Text>
        <Text style={styles.bankRow}>Bank: {BANK_TRANSFER.bank}</Text>
        <Text style={styles.bankRow}>Atas Nama: {BANK_TRANSFER.nama}</Text>
        <Text style={styles.bankRek}>No. Rek: {BANK_TRANSFER.rekening}</Text>
        <Text style={styles.bankHint}>Transfer sesuai nominal tagihan, lalu upload bukti di bawah.</Text>
      </Card>

      {approvedThisMonth && (
        <Card style={styles.paidCard}>
          <Text style={styles.paidText}>✅ Pembayaran {bulanIni} sudah disetujui</Text>
        </Card>
      )}

      {pendingThisMonth && (
        <Card style={styles.pendingCard}>
          <Text style={styles.pendingText}>⏳ Bukti {bulanIni} menunggu konfirmasi admin</Text>
        </Card>
      )}

      {!approvedThisMonth && !pendingThisMonth && (
      <Card style={styles.uploadCard}>
        <Text style={styles.uploadTitle}>Upload Bukti Pembayaran — {bulanIni}</Text>
        <Text style={styles.uploadAmount}>{room ? formatRupiah(room.harga) : '-'}</Text>

        <TouchableOpacity style={styles.photoBox} onPress={pickImage}>
          {buktiUri ? (
            <Image source={{ uri: buktiUri }} style={styles.preview} resizeMode="cover" />
          ) : (
            <Text style={styles.photoPlaceholder}>📷 Tap untuk pilih foto bukti transfer</Text>
          )}
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Catatan (opsional)"
          value={catatan}
          onChangeText={setCatatan}
        />

        <PrimaryButton label="Kirim Bukti Pembayaran" onPress={kirim} />
      </Card>
      )}

      <Text style={styles.section}>Riwayat Pembayaran</Text>

      {riwayat.length === 0 ? (
        <Card><Text style={styles.empty}>Belum ada riwayat pembayaran</Text></Card>
      ) : (
        riwayat.map((item) => (
          <Card key={item.id}>
            <Text style={styles.month}>{item.bulan}</Text>
            <Text style={styles.amount}>{formatRupiah(item.jumlah)}</Text>
            <Badge label={statusLabel(item.status)} tone={statusTone(item.status)} />
            {item.buktiUri ? (
              <Image source={{ uri: item.buktiUri }} style={styles.thumb} resizeMode="cover" />
            ) : null}
            <Text style={styles.date}>{new Date(item.createdAt).toLocaleString('id-ID')}</Text>
          </Card>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  bankCard: { backgroundColor: '#fffbeb', borderWidth: 1, borderColor: '#fde68a' },
  bankTitle: { fontSize: 17, fontWeight: '800', color: Colors.primaryDark, marginBottom: 8 },
  bankRow: { fontSize: 15, color: Colors.text, marginTop: 4 },
  bankRek: { fontSize: 20, fontWeight: '800', color: Colors.primary, marginTop: 8 },
  bankHint: { fontSize: 12, color: Colors.textMuted, marginTop: 10, fontStyle: 'italic' },
  paidCard: { backgroundColor: '#dcfce7', borderWidth: 1, borderColor: Colors.success },
  paidText: { fontSize: 16, fontWeight: '700', color: Colors.success, textAlign: 'center' },
  pendingCard: { backgroundColor: '#fef3c7', borderWidth: 1, borderColor: Colors.warning },
  pendingText: { fontSize: 15, fontWeight: '600', color: Colors.warning, textAlign: 'center' },
  uploadCard: { backgroundColor: '#f8faff' },
  uploadTitle: { fontSize: 16, fontWeight: '700', color: Colors.primaryDark },
  uploadAmount: { fontSize: 22, fontWeight: '800', color: Colors.primary, marginVertical: 8 },
  photoBox: {
    height: 160,
    backgroundColor: '#e8eeff',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#c7d7ff',
    borderStyle: 'dashed',
  },
  photoPlaceholder: { color: Colors.textMuted, fontSize: 14, textAlign: 'center', padding: 20 },
  preview: { width: '100%', height: '100%' },
  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#e2e8f5',
  },
  section: { fontSize: 18, fontWeight: '700', color: Colors.primaryDark, marginBottom: 8 },
  empty: { color: Colors.textMuted, textAlign: 'center' },
  month: { fontSize: 17, fontWeight: '700', color: Colors.primaryDark },
  amount: { fontSize: 15, color: Colors.primary, fontWeight: '600', marginTop: 4 },
  thumb: { width: '100%', height: 120, borderRadius: 10, marginTop: 10 },
  date: { fontSize: 11, color: Colors.textMuted, marginTop: 8 },
});
