import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, Badge } from '@/components/ui/screen';
import { Colors, formatRupiah } from '@/constants/smartkos';

export default function KamarScreen() {
  const { kamar } = useApp();

  return (
    <Screen title="🏠 Smart Room" subtitle="30 kamar dalam Smart Kos, Serang." showBack backTo="/">
      {kamar.map((k) => (
        <Card key={k.id} style={styles.roomCard}>
          <Image source={{ uri: k.gambar }} style={styles.roomImg} contentFit="cover" />
          <View style={styles.roomBody}>
            <View style={styles.header}>
              <Text style={styles.code}>{k.kode}</Text>
              <Badge label={k.tipe} />
            </View>
            <Text style={styles.price}>{formatRupiah(k.harga)} / bulan</Text>
            <Text style={styles.fac}>🛏️ {k.fasilitas.join(' • ')}</Text>
            <Text style={styles.ket}>{k.keterangan}</Text>
            <Badge
              label={k.status === 'tersedia' ? '🟢 Tersedia' : '🔴 Terisi'}
              tone={k.status === 'tersedia' ? 'success' : 'danger'}
            />
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  roomCard: { padding: 0, overflow: 'hidden' },
  roomImg: { width: '100%', height: 160 },
  roomBody: { padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: 18, fontWeight: '800', color: Colors.primaryDark },
  price: { fontSize: 16, fontWeight: '700', color: Colors.primary, marginTop: 8 },
  fac: { fontSize: 13, color: Colors.text, marginTop: 8, lineHeight: 20 },
  ket: { fontSize: 13, color: Colors.textMuted, marginTop: 4, fontStyle: 'italic', lineHeight: 20 },
});
