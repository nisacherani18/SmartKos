import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { Image } from 'expo-image';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, PrimaryButton, Badge } from '@/components/ui/screen';
import { Colors, formatRupiah } from '@/constants/smartkos';

export default function BookingScreen() {
  const { kamar, submitBooking } = useApp();
  const [selectedId, setSelectedId] = useState('');
  const [nama, setNama] = useState('');
  const [telepon, setTelepon] = useState('');
  const [email, setEmail] = useState('');

  const handleBooking = async () => {
    const error = await submitBooking({ kamarId: selectedId, nama, telepon, email });
    if (error) { Alert.alert('Gagal', error); return; }
    Alert.alert('Berhasil', 'Booking terkirim! Pemilik kos akan menghubungi Anda.');
    setNama(''); setTelepon(''); setEmail(''); setSelectedId('');
  };

  return (
    <Screen title="🔑 Booking Kamar" subtitle="Pilih kamar tersedia — tidak perlu login" showBack backTo="/">
      {kamar.map((k) => (
        <Card key={k.id} style={selectedId === k.id ? styles.selected : undefined}>
          <Image source={{ uri: k.gambar }} style={styles.img} contentFit="cover" />
          <Text style={styles.code}>Kamar {k.kode} — {k.tipe}</Text>
          <Text style={styles.price}>{formatRupiah(k.harga)} / bulan</Text>
          <Text style={styles.fac}>🛏️ {k.fasilitas.join(' • ')}</Text>
          <Badge label={k.status === 'tersedia' ? '🟢 Tersedia' : '🔴 Terisi'} tone={k.status === 'tersedia' ? 'success' : 'danger'} />
          {k.status === 'tersedia' && (
            <PrimaryButton
              label={selectedId === k.id ? '✓ Dipilih' : 'Pilih Kamar'}
              onPress={() => setSelectedId(k.id)}
              variant={selectedId === k.id ? 'success' : 'primary'}
            />
          )}
        </Card>
      ))}

      {selectedId ? (
        <Card>
          <Text style={styles.formTitle}>Data Pemesan</Text>
          <TextInput style={styles.input} placeholder="Nama lengkap" value={nama} onChangeText={setNama} />
          <TextInput style={styles.input} placeholder="No. telepon" value={telepon} onChangeText={setTelepon} keyboardType="phone-pad" />
          <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          <PrimaryButton label="Kirim Booking" onPress={handleBooking} />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  img: { width: '100%', height: 140, borderRadius: 12, marginBottom: 10 },
  selected: { borderWidth: 2, borderColor: Colors.primary },
  code: { fontSize: 18, fontWeight: '700', color: Colors.primaryDark },
  price: { fontSize: 15, color: Colors.primary, fontWeight: '600', marginTop: 6 },
  fac: { fontSize: 13, color: Colors.textMuted, marginTop: 4 },
  formTitle: { fontSize: 16, fontWeight: '700', color: Colors.primaryDark, marginBottom: 10 },
  input: { backgroundColor: '#f4f6fb', padding: 14, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#e2e8f5' },
});
