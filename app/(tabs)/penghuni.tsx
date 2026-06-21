import { View, Text, StyleSheet } from 'react-native';

export default function PenghuniScreen() {
  return (
    <View style={styles.container}>

      <Text style={styles.title}>👤 Dashboard Penghuni</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🏠 Kamar Saya</Text>
        <Text>Kamar A03</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>💰 Tagihan Bulan Ini</Text>
        <Text>Rp 1.000.000</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>📷 QR Code Akses</Text>
        <Text>QR Code aktif</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>📝 Keluhan</Text>
        <Text>Belum ada keluhan</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🔑 Booking Kamar</Text>
        <Text>Lihat kamar yang tersedia</Text>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#eef4ff',
    padding: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#2b3a67',
  },

  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },

});