import { useState } from 'react';
import { TextInput, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, PrimaryButton } from '@/components/ui/screen';

export default function KeluhanScreen() {
  const { user, submitKeluhan } = useApp();
  const [isi, setIsi] = useState('');

  const kirim = async () => {
    const error = await submitKeluhan(isi);
    if (error) {
      Alert.alert('Gagal', error);
      return;
    }
    setIsi('');
    Alert.alert('Sukses', 'Keluhan terkirim ke pemilik kos!', [
      { text: 'OK', onPress: () => router.replace('/penghuni-dashboard') },
    ]);
  };

  if (!user || user.role !== 'penghuni') {
    return (
      <Screen title="📝 Keluhan" showBack>
        <Card>
          <PrimaryButton label="Login dulu" onPress={() => router.replace('/login')} />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen title="📝 Keluhan" subtitle={`${user.nama} • ${user.kamarKode}`} showBack backTo="/penghuni-dashboard">
      <Card>
        <TextInput
          placeholder="Tulis keluhan Anda di sini..."
          style={styles.input}
          value={isi}
          onChangeText={setIsi}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
        />
        <PrimaryButton label="Kirim Keluhan" onPress={kirim} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: '#f4f6fb',
    padding: 14,
    borderRadius: 12,
    minHeight: 140,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#e2e8f5',
    marginBottom: 4,
  },
});
