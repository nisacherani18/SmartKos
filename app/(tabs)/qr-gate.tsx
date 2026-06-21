import { View, Text, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useApp } from '@/contexts/AppContext';
import { GATE_QR_TOKEN } from '@/constants/smartkos';
import { Screen, Card } from '@/components/ui/screen';
import { Colors } from '@/constants/smartkos';

export default function QRGateScreen() {
  const { user } = useApp();

  if (!user || user.role !== 'pemilik') {
    return (
      <Screen title="QR Pintu" showBack>
        <Card><Text>Akses khusus pemilik kos.</Text></Card>
      </Screen>
    );
  }

  return (
    <Screen title="🚪 QR Pintu Masuk" subtitle="Tempel/cetak QR ini di pintu masuk kos" showBack backTo="/admin">
      <Card style={styles.qrCard}>
        <Text style={styles.title}>QR Code Resmi SmartKos</Text>
        <Text style={styles.sub}>Satu QR untuk semua penghuni — hanya penghuni & admin yang bisa scan</Text>
        <View style={styles.qrWrap}>
          <QRCode value={GATE_QR_TOKEN} size={220} backgroundColor="#fff" color={Colors.primaryDark} />
        </View>
        <Text style={styles.token}>{GATE_QR_TOKEN}</Text>
      </Card>
      <Card>
        <Text style={styles.infoTitle}>Cara Pakai</Text>
        <Text style={styles.info}>1. Cetak atau tampilkan QR ini di pintu masuk kos</Text>
        <Text style={styles.info}>2. Penghuni scan via menu "Scan QR Masuk" di dashboard</Text>
        <Text style={styles.info}>3. Admin juga bisa scan untuk verifikasi</Text>
        <Text style={styles.info}>4. Pengunjung umum tidak bisa scan (harus login dulu)</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  qrCard: { alignItems: 'center', paddingVertical: 24 },
  title: { fontSize: 20, fontWeight: '800', color: Colors.primaryDark },
  sub: { fontSize: 13, color: Colors.textMuted, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  qrWrap: {
    marginVertical: 20, padding: 16, backgroundColor: '#fff',
    borderRadius: 16, borderWidth: 3, borderColor: Colors.primary,
  },
  token: { fontSize: 11, color: Colors.textMuted },
  infoTitle: { fontSize: 16, fontWeight: '700', color: Colors.primaryDark, marginBottom: 8 },
  info: { fontSize: 14, color: Colors.text, marginTop: 6, lineHeight: 22 },
});
