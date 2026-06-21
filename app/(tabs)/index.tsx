import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { OccupancyChart } from '@/components/OccupancyChart';
import { Screen, Card, StatBox, PrimaryButton } from '@/components/ui/screen';
import { APP_NAME, Colors, SMART_KOSAN } from '@/constants/smartkos';
import { openKosanMaps } from '@/lib/maps';

export default function BerandaScreen() {
  const { getKamarStats } = useApp();
  const stats = getKamarStats();

  return (
    <Screen title={`🏠 ${APP_NAME}`} subtitle="Satu kos, 30 kamar — dikelola digital & aman.">
      <Card style={styles.hero}>
        <Image source={{ uri: SMART_KOSAN.gambar }} style={styles.heroImg} contentFit="cover" />
        <View style={styles.heroBody}>
          <Text style={styles.heroTitle}>{SMART_KOSAN.nama}</Text>
          <Text style={styles.heroAddr}>📍 {SMART_KOSAN.alamat}</Text>
        </View>
      </Card>

      <Card>
        <Text style={styles.profileTitle}>Profil Lengkap {APP_NAME}</Text>
        <Text style={styles.profileText}>{SMART_KOSAN.deskripsi}</Text>
        <Text style={styles.profileRow}>📞 Admin: {SMART_KOSAN.telepon}</Text>
        <Text style={styles.profileRow}>🏠 Total: 30 Smart Room dalam 1 bangunan</Text>
        <Text style={styles.profileRow}>👤 Pengelola: 1 pemilik kos</Text>
        <PrimaryButton label="📍 Buka Lokasi di Maps" onPress={openKosanMaps} variant="secondary" />
      </Card>

      <View style={styles.statsRow}>
        <StatBox value={stats.total} label="Total Kamar" color={Colors.primary} />
        <StatBox value={stats.terisi} label="Terisi" color={Colors.accent} />
        <StatBox value={stats.kosong} label="Kosong" color={Colors.success} />
      </View>

      <Card>
        <OccupancyChart total={stats.total} terisi={stats.terisi} kosong={stats.kosong} />
      </Card>

      <Card>
        <Text style={styles.cardTitle}>🏠 Lihat Semua Kamar</Text>
        <Text style={styles.cardDesc}>Smart Room 01 — 30 dengan foto, tipe, harga & status.</Text>
        <PrimaryButton label="Lihat Semua Kamar" onPress={() => router.push('/kamar')} />
      </Card>

      <Card>
        <Text style={styles.cardTitle}>🔑 Booking Kamar</Text>
        <Text style={styles.cardDesc}>Booking tanpa login. Data hanya dilihat pemilik kos.</Text>
        <PrimaryButton label="Booking Sekarang" onPress={() => router.push('/booking')} variant="secondary" />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { padding: 0, overflow: 'hidden' },
  heroImg: { width: '100%', height: 160 },
  heroBody: { padding: 16, backgroundColor: Colors.primary },
  heroTitle: { fontSize: 24, fontWeight: '800', color: '#fff' },
  heroAddr: { fontSize: 14, color: '#e8eeff', marginTop: 4 },
  profileTitle: { fontSize: 18, fontWeight: '700', color: Colors.primaryDark, marginBottom: 8 },
  profileText: { fontSize: 14, color: Colors.text, lineHeight: 22 },
  profileRow: { fontSize: 14, color: Colors.textMuted, marginTop: 8 },
  statsRow: { flexDirection: 'row', marginBottom: 4, marginHorizontal: -4 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: Colors.primaryDark, marginBottom: 6 },
  cardDesc: { fontSize: 14, color: Colors.textMuted, lineHeight: 21, marginBottom: 4 },
});
