import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { Screen, Card, PrimaryButton } from '@/components/ui/screen';
import { Colors } from '@/constants/smartkos';

export default function ScanQRScreen() {
  const { user, scanGateQR } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const navigated = useRef(false);

  useEffect(() => {
    if (!permission?.granted) requestPermission();
  }, [permission, requestPermission]);

  useEffect(() => {
    if (!successMsg || !user || navigated.current) return;

    const dest = user.role === 'pemilik' ? '/admin' : '/penghuni-dashboard';
    const timer = setTimeout(() => {
      navigated.current = true;
      router.replace(dest);
    }, 2000);

    return () => clearTimeout(timer);
  }, [successMsg, user]);

  if (!user || (user.role !== 'penghuni' && user.role !== 'pemilik')) {
    return (
      <Screen title="Scan QR" showBack backTo="/login">
        <Card>
          <Text style={styles.error}>Hanya penghuni terdaftar dan pemilik kos yang bisa scan QR masuk.</Text>
          <PrimaryButton label="Login" onPress={() => router.replace('/login')} />
        </Card>
      </Screen>
    );
  }

  if (!permission?.granted) {
    return (
      <Screen title="📷 Scan QR Masuk" subtitle="Izinkan akses kamera" showBack backTo={user.role === 'pemilik' ? '/admin' : '/penghuni-dashboard'}>
        <Card>
          <PrimaryButton label="Izinkan Kamera" onPress={() => { void requestPermission(); }} />
        </Card>
      </Screen>
    );
  }

  const handleScan = async ({ data }: { data: string }) => {
    if (scanned || successMsg) return;
    setScanned(true);

    const error = await scanGateQR(data);
    if (error) {
      setScanned(false);
      return;
    }

    setSuccessMsg(`Selamat datang, ${user.nama}! Masuk tercatat.`);
  };

  const backDest = user.role === 'pemilik' ? '/admin' : '/penghuni-dashboard';

  return (
    <Screen title="📷 Scan QR Masuk" subtitle="Arahkan kamera ke QR pintu masuk" showBack backTo={backDest} scroll={false}>
      {successMsg ? (
        <View style={styles.successBox}>
          <Text style={styles.successIcon}>✅</Text>
          <Text style={styles.successTitle}>Berhasil Masuk!</Text>
          <Text style={styles.successText}>{successMsg}</Text>
          <Text style={styles.successHint}>Menuju dashboard...</Text>
        </View>
      ) : (
        <View style={styles.cameraWrap}>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={scanned ? undefined : handleScan}
          />
          <View style={styles.overlay}>
            <View style={styles.frame} />
            <Text style={styles.hint}>Posisikan QR di dalam kotak</Text>
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { color: Colors.textMuted, textAlign: 'center', lineHeight: 22 },
  cameraWrap: { flex: 1, borderRadius: 20, overflow: 'hidden', marginBottom: 14, minHeight: 360 },
  camera: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  frame: {
    width: 220, height: 220, borderWidth: 3, borderColor: Colors.primary,
    borderRadius: 16, backgroundColor: 'transparent',
  },
  hint: { color: '#fff', marginTop: 20, fontWeight: '600', textShadowColor: '#000', textShadowRadius: 4 },
  successBox: {
    backgroundColor: '#dcfce7',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.success,
    marginTop: 40,
  },
  successIcon: { fontSize: 48 },
  successTitle: { fontSize: 22, fontWeight: '800', color: Colors.success, marginTop: 12 },
  successText: { fontSize: 15, color: Colors.text, marginTop: 8, textAlign: 'center' },
  successHint: { fontSize: 13, color: Colors.textMuted, marginTop: 16 },
});
