import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FAQ_ITEMS } from '@/constants/smartkos';
import { openWhatsAppCS } from '@/lib/whatsapp';
import { Screen, Card, PrimaryButton } from '@/components/ui/screen';
import { Colors } from '@/constants/smartkos';

export default function BantuanTabScreen() {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <Screen title="🆘 Bantuan" subtitle="Customer service & pusat informasi Smart Kos">
      <Card style={styles.helpCard}>
        <Text style={styles.helpTitle}>Butuh Bantuan?</Text>
        <Text style={styles.helpText}>
          Ada masalah dan memerlukan bantuan? Jangan ragu untuk menghubungi tim customer service kami.
        </Text>
        <PrimaryButton
          label="💬 Hubungi CS via WhatsApp"
          onPress={openWhatsAppCS}
          variant="whatsapp"
        />
        <Text style={styles.waHint}>Pesan otomatis sudah disiapkan — tinggal tekan kirim.</Text>
      </Card>

      <Text style={styles.section}>📚 Pusat Informasi</Text>

      {FAQ_ITEMS.map((item) => {
        const isOpen = expanded === item.id;
        return (
          <Card key={item.id}>
            <TouchableOpacity onPress={() => setExpanded(isOpen ? null : item.id)} activeOpacity={0.85}>
              <View style={styles.row}>
                <Text style={styles.icon}>{item.icon}</Text>
                <View style={styles.textCol}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.summary}>{item.summary}</Text>
                </View>
                <Text style={styles.chevron}>{isOpen ? '▲' : '▼'}</Text>
              </View>
            </TouchableOpacity>
            {isOpen && (
              <View style={styles.content}>
                <Text style={styles.contentText}>{item.content}</Text>
              </View>
            )}
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  helpCard: { backgroundColor: '#fff7ed', borderWidth: 1, borderColor: '#fed7aa' },
  helpTitle: { fontSize: 18, fontWeight: '700', color: Colors.warning },
  helpText: { fontSize: 14, color: Colors.text, lineHeight: 22, marginVertical: 10 },
  waHint: { fontSize: 12, color: Colors.textMuted, textAlign: 'center', marginTop: 8 },
  section: { fontSize: 18, fontWeight: '700', color: Colors.primaryDark, marginVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  icon: { fontSize: 28, marginRight: 12 },
  textCol: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: Colors.primaryDark, lineHeight: 22 },
  summary: { fontSize: 13, color: Colors.textMuted, marginTop: 4 },
  chevron: { fontSize: 14, color: Colors.primary, marginTop: 4 },
  content: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#e2e8f5' },
  contentText: { fontSize: 14, color: Colors.text, lineHeight: 24 },
});
