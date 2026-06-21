import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, PrimaryButton } from '@/components/ui/screen';
import { Colors, PEMILIK_EMAIL } from '@/constants/smartkos';

type Tab = 'pemilik' | 'penghuni';

export default function LoginScreen() {
  const { loginPemilik, loginPenghuni, user } = useApp();
  const [tab, setTab] = useState<Tab>('penghuni');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    const error = await (tab === 'pemilik'
      ? loginPemilik(email, password)
      : loginPenghuni(email, password));

    if (error) {
      Alert.alert('Gagal Masuk', error);
      return;
    }

    router.replace(tab === 'pemilik' ? '/admin' : '/penghuni-dashboard');
  };

  if (user) {
    return (
      <Screen title="🔐 Login" subtitle="Anda sudah masuk.">
        <Card>
          <Text style={styles.loggedIn}>
            Masuk sebagai <Text style={styles.bold}>{user.nama}</Text> ({user.role})
          </Text>
          <PrimaryButton
            label={user.role === 'pemilik' ? 'Ke Dashboard Admin' : 'Ke Dashboard Saya'}
            onPress={() =>
              router.replace(user.role === 'pemilik' ? '/admin' : '/penghuni-dashboard')
            }
          />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen title="🔐 Login" subtitle="Masuk sebagai pemilik kos atau penghuni yang sudah terdaftar.">
      <View style={styles.tabs}>
        {(['penghuni', 'pemilik'] as Tab[]).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'penghuni' ? '👤 Penghuni' : '🧑‍💼 Pemilik Kos'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Card>
        <Text style={styles.label}>
          {tab === 'pemilik' ? 'Email Pemilik' : 'Email Penghuni'}
        </Text>
        <TextInput
          style={styles.input}
          placeholder={tab === 'pemilik' ? PEMILIK_EMAIL : 'email@contoh.com'}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Masukkan password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <PrimaryButton label="Masuk" onPress={handleLogin} />

        {tab === 'pemilik' ? (
          <Text style={styles.hint}>
            Hanya ada 1 akun pemilik kos. Tidak bisa daftar sebagai pemilik.
          </Text>
        ) : (
          <>
            <Text style={styles.hint}>
              Belum punya akun? Daftar hanya untuk penghuni yang sudah menyewa kos.
            </Text>
            <PrimaryButton
              label="📝 Daftar sebagai Penghuni"
              onPress={() => router.push('/daftar')}
              variant="secondary"
            />
          </>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#e8eeff',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  tab: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontWeight: '600', color: Colors.textMuted, fontSize: 13 },
  tabTextActive: { color: '#fff' },
  label: { fontSize: 14, fontWeight: '600', color: Colors.primaryDark, marginBottom: 6, marginTop: 8 },
  input: {
    backgroundColor: '#f4f6fb',
    padding: 14,
    borderRadius: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#e2e8f5',
  },
  hint: { fontSize: 13, color: Colors.textMuted, marginTop: 14, lineHeight: 20, textAlign: 'center' },
  loggedIn: { fontSize: 16, color: Colors.text, textAlign: 'center', lineHeight: 24 },
  bold: { fontWeight: '700', color: Colors.primaryDark },
});
