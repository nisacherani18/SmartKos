import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, TouchableOpacity, Platform } from 'react-native';
import { Image } from 'expo-image';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, PrimaryButton } from '@/components/ui/screen';
import { Colors, formatRupiah } from '@/constants/smartkos';
import { JenisKelamin, StatusMenikah } from '@/types/database';

const JK_OPTIONS: JenisKelamin[] = ['Laki-laki', 'Perempuan'];
const SM_OPTIONS: StatusMenikah[] = ['Belum Menikah', 'Menikah'];

function ChipSelect<T extends string>({
  options, value, onChange,
}: { options: T[]; value: T | ''; onChange: (v: T) => void }) {
  return (
    <View style={styles.chips}>
      {options.map((opt) => (
        <TouchableOpacity key={opt} style={[styles.chip, value === opt && styles.chipActive]} onPress={() => onChange(opt)}>
          <Text style={[styles.chipText, value === opt && styles.chipTextActive]}>{opt}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function DaftarScreen() {
  const { kamar, registerPenghuni } = useApp();
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [telepon, setTelepon] = useState('');
  const [password, setPassword] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<JenisKelamin | ''>('');
  const [tempatKerja, setTempatKerja] = useState('');
  const [kontakDarurat, setKontakDarurat] = useState('');
  const [statusMenikah, setStatusMenikah] = useState<StatusMenikah | ''>('');
  const [tanggalMasuk, setTanggalMasuk] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);
  const [kamarId, setKamarId] = useState('');

  const kamarTersedia = kamar.filter((k) => k.status === 'tersedia');

  const handleDaftar = async () => {
    if (!jenisKelamin || !statusMenikah) {
      Alert.alert('Gagal', 'Pilih jenis kelamin dan status pernikahan');
      return;
    }
    const error = await registerPenghuni({
      nama, email, telepon, password, kamarId,
      jenisKelamin, tempatKerja, kontakDarurat, statusMenikah,
      tanggalMasuk: tanggalMasuk.toISOString(),
    });
    if (error) {
      Alert.alert('Gagal Daftar', error);
      return;
    }
    Alert.alert('Berhasil', 'Akun penghuni berhasil dibuat!', [
      { text: 'OK', onPress: () => router.replace('/penghuni-dashboard') },
    ]);
  };

  return (
    <Screen title="📝 Daftar Penghuni" subtitle="Isi data lengkap & tanggal masuk kos." showBack backTo="/login">
      <Card>
        <Text style={styles.sectionLabel}>Data Diri</Text>
        <Text style={styles.label}>Nama Lengkap</Text>
        <TextInput style={styles.input} placeholder="Nama sesuai KTP" value={nama} onChangeText={setNama} />
        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} placeholder="email@contoh.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Text style={styles.label}>No. Telepon</Text>
        <TextInput style={styles.input} placeholder="08xxxxxxxxxx" value={telepon} onChangeText={setTelepon} keyboardType="phone-pad" />
        <Text style={styles.label}>Password</Text>
        <TextInput style={styles.input} placeholder="Buat password" value={password} onChangeText={setPassword} secureTextEntry />
        <Text style={styles.label}>Jenis Kelamin</Text>
        <ChipSelect options={JK_OPTIONS} value={jenisKelamin} onChange={setJenisKelamin} />
        <Text style={styles.label}>Kantor / Kampus / Sekolah</Text>
        <TextInput style={styles.input} placeholder="Contoh: PT ABC / UI" value={tempatKerja} onChangeText={setTempatKerja} />
        <Text style={styles.label}>Kontak Darurat</Text>
        <TextInput style={styles.input} placeholder="Nama & no. HP keluarga" value={kontakDarurat} onChangeText={setKontakDarurat} />
        <Text style={styles.label}>Status Pernikahan</Text>
        <ChipSelect options={SM_OPTIONS} value={statusMenikah} onChange={setStatusMenikah} />

        <Text style={styles.label}>📅 Tanggal Masuk Kos</Text>
        <TouchableOpacity style={styles.dateBtn} onPress={() => setShowCalendar(true)}>
          <Text style={styles.dateText}>
            {tanggalMasuk.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </Text>
        </TouchableOpacity>
        <Text style={styles.dateHint}>Jatuh tempo bayar setiap bulan sesuai tanggal ini.</Text>
        {showCalendar && (
          <DateTimePicker
            value={tanggalMasuk}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            onChange={(_, date) => {
              setShowCalendar(Platform.OS === 'ios');
              if (date) setTanggalMasuk(date);
            }}
          />
        )}
      </Card>

      <Text style={styles.sectionTitle}>Pilih Smart Room</Text>
      {kamarTersedia.length === 0 ? (
        <Card><Text style={styles.empty}>Tidak ada kamar tersedia.</Text></Card>
      ) : (
        kamarTersedia.map((k) => (
          <TouchableOpacity key={k.id} onPress={() => setKamarId(k.id)} activeOpacity={0.85}>
            <Card style={kamarId === k.id ? styles.selected : undefined}>
              <Image source={{ uri: k.gambar }} style={styles.roomImg} contentFit="cover" />
              <Text style={styles.roomCode}>{k.kode} — {k.tipe}</Text>
              <Text style={styles.roomPrice}>{formatRupiah(k.harga)} / bulan</Text>
              {kamarId === k.id && <Text style={styles.check}>✓ Dipilih</Text>}
            </Card>
          </TouchableOpacity>
        ))
      )}

      <PrimaryButton label="Daftar Sekarang" onPress={handleDaftar} disabled={!kamarId} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionLabel: { fontSize: 16, fontWeight: '800', color: Colors.primary, marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.primaryDark, marginBottom: 6, marginTop: 8 },
  input: { backgroundColor: '#f4f6fb', padding: 14, borderRadius: 12, fontSize: 15, borderWidth: 1, borderColor: '#e2e8f5' },
  dateBtn: { backgroundColor: '#f4f6fb', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.primary },
  dateText: { fontSize: 15, color: Colors.primaryDark, fontWeight: '600' },
  dateHint: { fontSize: 12, color: Colors.textMuted, marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, backgroundColor: '#f4f6fb', borderWidth: 1, borderColor: '#e2e8f5' },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: 13, color: Colors.textMuted, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.primaryDark, marginBottom: 10 },
  selected: { borderWidth: 2, borderColor: Colors.primary },
  roomImg: { width: '100%', height: 120, borderRadius: 12, marginBottom: 10 },
  roomCode: { fontSize: 17, fontWeight: '700', color: Colors.primaryDark },
  roomPrice: { fontSize: 15, color: Colors.primary, fontWeight: '600', marginTop: 4 },
  check: { color: Colors.success, fontWeight: '700', marginTop: 8 },
  empty: { color: Colors.textMuted, textAlign: 'center' },
});
