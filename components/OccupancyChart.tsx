import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/smartkos';

type Props = {
  total: number;
  terisi: number;
  kosong: number;
};

export function OccupancyChart({ total, terisi, kosong }: Props) {
  const pctTerisi = total ? Math.round((terisi / total) * 100) : 0;
  const pctKosong = total ? Math.round((kosong / total) * 100) : 0;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>📊 Grafik Ketersediaan Kamar</Text>

      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${pctTerisi}%`, backgroundColor: Colors.accent }]} />
        <View style={[styles.barFill, { width: `${pctKosong}%`, backgroundColor: Colors.success }]} />
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: Colors.accent }]} />
          <Text style={styles.legendText}>Terisi {terisi} ({pctTerisi}%)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: Colors.success }]} />
          <Text style={styles.legendText}>Kosong {kosong} ({pctKosong}%)</Text>
        </View>
      </View>

      <View style={styles.miniBars}>
        {Array.from({ length: Math.min(total, 30) }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.miniBar,
              { backgroundColor: i < terisi ? Colors.accent : Colors.success },
            ]}
          />
        ))}
      </View>
      <Text style={styles.caption}>Total {total} kamar Smart Room</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  title: { fontSize: 16, fontWeight: '700', color: Colors.primaryDark, marginBottom: 12 },
  barTrack: { flexDirection: 'row', height: 18, borderRadius: 10, overflow: 'hidden', backgroundColor: '#e2e8f5' },
  barFill: { height: '100%' },
  legend: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendText: { fontSize: 12, color: Colors.textMuted, fontWeight: '600' },
  miniBars: { flexDirection: 'row', flexWrap: 'wrap', gap: 3, marginTop: 14 },
  miniBar: { width: 8, height: 24, borderRadius: 3 },
  caption: { fontSize: 11, color: Colors.textMuted, marginTop: 8, textAlign: 'center' },
});
