import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/smartkos';

const hidden = { href: null, headerShown: false };

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#e2e8f5',
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontWeight: '600', fontSize: 11 },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
          tabBarIcon: ({ color }) => <TabIcon emoji="🏠" color={color} />,
        }}
      />
      <Tabs.Screen
        name="login"
        options={{
          title: 'Login',
          tabBarIcon: ({ color }) => <TabIcon emoji="🔐" color={color} />,
        }}
      />
      <Tabs.Screen
        name="bantuan"
        options={{
          title: 'Bantuan',
          tabBarIcon: ({ color }) => <TabIcon emoji="🆘" color={color} />,
        }}
      />
      <Tabs.Screen name="daftar" options={hidden} />
      <Tabs.Screen name="admin" options={hidden} />
      <Tabs.Screen name="penghuni-dashboard" options={hidden} />
      <Tabs.Screen name="kamar" options={hidden} />
      <Tabs.Screen name="booking" options={hidden} />
      <Tabs.Screen name="keluhan" options={hidden} />
      <Tabs.Screen name="pembayaran" options={hidden} />
      <Tabs.Screen name="qrcode" options={hidden} />
      <Tabs.Screen name="admin-booking" options={hidden} />
      <Tabs.Screen name="daftar-penghuni" options={hidden} />
      <Tabs.Screen name="scan-qr" options={hidden} />
      <Tabs.Screen name="qr-gate" options={hidden} />
      <Tabs.Screen name="penghuni" options={hidden} />
      <Tabs.Screen name="profil" options={hidden} />
      <Tabs.Screen name="explore" options={hidden} />
    </Tabs>
  );
}

function TabIcon({ emoji, color }: { emoji: string; color: string }) {
  return <Text style={{ fontSize: 22, opacity: color === Colors.primary ? 1 : 0.55 }}>{emoji}</Text>;
}
