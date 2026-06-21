import { View, Text, StyleSheet } from 'react-native';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, Badge } from '@/components/ui/screen';
import { Colors } from '@/constants/smartkos';

export default function QRCodeScreen() {
  const { user, penghuni } = useApp();

  if (!user || user.role !== 'penghuni') {
    return (
      <Screen title="🪪 Kartu Penghuni" showBack>
        <Card><Text style={styles.error}>Login sebagai penghuni untuk melihat kartu.</Text></Card>
      </Screen>
    );
  }

  const profile = penghuni.find((p) => p.id === user.id);

  return (
    <Screen title="🪪 Kartu Penghuni" subtitle="Identitas digital penghuni Smart Kos" showBack backTo="/penghuni-dashboard">
      <Card style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.nama.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user.nama}</Text>
        <Text style={styles.kamar}>Kamar {user.kamarKode}</Text>
        {profile && (
          <>
            <Text style={styles.detail}>{profile.jenisKelamin}</Text>
            <Text style={styles.detail}>🏢 {profile.tempatKerja}</Text>
            <Text style={styles.detail}>📞 Darurat: {profile.kontakDarurat}</Text>
          </>
        )}
        <Badge label="✅ Penghuni Aktif" tone="success" />
        <Text style={styles.id}>ID: {user.id}</Text>
      </Card>

      <Card>
        <Text style={styles.infoTitle}>Informasi</Text>
        <Text style={styles.infoText}>
          Kartu ini sebagai identitas digital penghuni. Untuk masuk kos, gunakan menu
          "Scan QR Masuk" dan arahkan ke QR Code di pintu masuk.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { color: Colors.textMuted, textAlign: 'center' },
  card: { alignItems: 'center', paddingVertical: 28 },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarText: { fontSize: 36, fontWeight: '800', color: '#fff' },
  name: { fontSize: 24, fontWeight: '800', color: Colors.primaryDark },
  kamar: { fontSize: 16, color: Colors.textMuted, marginTop: 4 },
  detail: { fontSize: 14, color: Colors.text, marginTop: 6 },
  id: { fontSize: 10, color: Colors.textMuted, marginTop: 12 },
  infoTitle: { fontSize: 16, fontWeight: '700', color: Colors.primaryDark, marginBottom: 8 },
  infoText: { fontSize: 14, color: Colors.text, lineHeight: 22 },
});
