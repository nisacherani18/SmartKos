import { Text, StyleSheet } from 'react-native';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, Badge } from '@/components/ui/screen';
import { Colors } from '@/constants/smartkos';

export default function AdminBookingScreen() {
  const { user, booking } = useApp();

  if (!user || user.role !== 'pemilik') {
    return (
      <Screen title="Booking" showBack>
        <Card><Text>Akses khusus pemilik kos.</Text></Card>
      </Screen>
    );
  }

  return (
    <Screen title="🔑 Booking Masuk" subtitle="Daftar pemesanan kamar dari pengunjung" showBack backTo="/admin">
      {booking.length === 0 ? (
        <Card><Text style={styles.empty}>Belum ada booking masuk</Text></Card>
      ) : (
        booking.map((b) => (
          <Card key={b.id}>
            <Text style={styles.name}>{b.nama}</Text>
            <Text style={styles.row}>📧 {b.email}</Text>
            <Text style={styles.row}>📱 {b.telepon}</Text>
            <Text style={styles.row}>🚪 Kamar {b.kamarKode}</Text>
            <Badge
              label={b.status === 'pending' ? '⏳ Menunggu' : b.status === 'confirmed' ? '✅ Dikonfirmasi' : '❌ Dibatalkan'}
              tone={b.status === 'pending' ? 'warning' : b.status === 'confirmed' ? 'success' : 'danger'}
            />
            <Text style={styles.date}>{new Date(b.createdAt).toLocaleString('id-ID')}</Text>
          </Card>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { color: Colors.textMuted, textAlign: 'center' },
  name: { fontSize: 18, fontWeight: '700', color: Colors.primaryDark },
  row: { fontSize: 14, color: Colors.text, marginTop: 6 },
  date: { fontSize: 11, color: Colors.textMuted, marginTop: 8 },
});
