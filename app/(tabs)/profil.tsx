import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function ProfilScreen() {
  return (
    <ScrollView style={styles.container}>

      <View style={styles.profileCard}>
        <Text style={styles.name}>👤 Nisa Cherani</Text>
        <Text style={styles.info}>📞 0812-3456-7890</Text>
        <Text style={styles.info}>📧 nisa@gmail.com</Text>
        <Text style={styles.info}>🏠 SmartKos</Text>
        <Text style={styles.info}>🚪 Kamar A03</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>📋 Informasi Penghuni</Text>
        <Text>Status: Aktif</Text>
        <Text>Tanggal Masuk: 01 Juni 2026</Text>
        <Text>Pekerjaan: Mahasiswa</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>⚙️ Pengaturan Akun</Text>
        <Text>Ubah Profil</Text>
        <Text>Ubah Password</Text>
        <Text>Keluar Akun</Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef4ff',
    padding: 15,
  },

  profileCard: {
    backgroundColor: '#4f7cff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },

  name: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  info: {
    color: '#fff',
    marginBottom: 5,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },

  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
});