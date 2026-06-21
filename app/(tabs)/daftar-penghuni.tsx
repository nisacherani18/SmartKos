import { Text, StyleSheet } from 'react-native';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, Badge } from '@/components/ui/screen';
import { Colors } from '@/constants/smartkos';

export default function DaftarPenghuniScreen() {
  const { user, penghuni, kamar, kosan } = useApp();

  if (!user || user.role !== 'pemilik') {
    return (
      <Screen title="Penghuni" showBack>
        <Card><Text>Akses khusus pemilik kos.</Text></Card>
      </Screen>
    );
  }

  return (
    <Screen title="👥 Daftar Penghuni" subtitle="Data lengkap semua penghuni terdaftar" showBack backTo="/admin">
      {penghuni.length === 0 ? (
        <Card><Text style={styles.empty}>Belum ada penghuni terdaftar</Text></Card>
      ) : (
        penghuni.map((p) => {
          const room = kamar.find((k) => k.id === p.kamarId);
          const kos = kosan.find((k) => k.id === p.kosanId);
          return (
            <Card key={p.id}>
              <Text style={styles.name}>{p.nama}</Text>
              <Text style={styles.row}>📧 {p.email}</Text>
              <Text style={styles.row}>📱 {p.telepon}</Text>
              <Text style={styles.row}>🚪 Kamar {room?.kode ?? '-'} • {kos?.nama ?? ''}</Text>
              <Text style={styles.row}>👤 {p.jenisKelamin} • {p.statusMenikah}</Text>
              <Text style={styles.row}>🏢 {p.tempatKerja}</Text>
              <Text style={styles.row}>🆘 Darurat: {p.kontakDarurat}</Text>
              <Badge label={p.status === 'aktif' ? '🟢 Aktif' : '🟡 Menunggak'} tone={p.status === 'aktif' ? 'success' : 'warning'} />
              <Text style={styles.date}>Masuk: {new Date(p.tanggalMasuk).toLocaleDateString('id-ID')}</Text>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { color: Colors.textMuted, textAlign: 'center' },
  name: { fontSize: 18, fontWeight: '700', color: Colors.primaryDark },
  row: { fontSize: 14, color: Colors.text, marginTop: 6 },
  date: { fontSize: 12, color: Colors.textMuted, marginTop: 8 },
});
