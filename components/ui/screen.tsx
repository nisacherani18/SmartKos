import { ReactNode } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { router, Href } from 'expo-router';
import { Colors } from '@/constants/smartkos';

type ScreenProps = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  scroll?: boolean;
  showBack?: boolean;
  backTo?: Href;
  headerRight?: ReactNode;
  style?: ViewStyle;
};

function BackFooter({ backTo }: { backTo?: Href }) {
  const goBack = () => {
    if (backTo) {
      router.replace(backTo);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <View style={styles.footer}>
      <TouchableOpacity style={styles.backFooterBtn} onPress={goBack} activeOpacity={0.85}>
        <Text style={styles.backFooterText}>← Kembali</Text>
      </TouchableOpacity>
    </View>
  );
}

export function Screen({
  children,
  title,
  subtitle,
  scroll = true,
  showBack = false,
  backTo,
  headerRight,
  style,
}: ScreenProps) {
  const header = (title || subtitle) ? (
    <View style={styles.headerRow}>
      <View style={styles.headerLeft}>
        {title ? <Text style={styles.title}>{title}</Text> : null}
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {headerRight}
    </View>
  ) : null;

  if (scroll) {
    return (
      <View style={[styles.wrapper, style]}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={[styles.scrollContent, showBack && styles.scrollWithFooter]}
          showsVerticalScrollIndicator={false}
        >
          {header}
          {children}
        </ScrollView>
        {showBack && <BackFooter backTo={backTo} />}
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, style]}>
      <View style={[styles.container, styles.scrollContent, showBack && styles.scrollWithFooter]}>
        {header}
        {children}
      </View>
      {showBack && <BackFooter backTo={backTo} />}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function StatBox({
  value,
  label,
  color = Colors.primary,
}: {
  value: string | number;
  label: string;
  color?: string;
}) {
  return (
    <View style={styles.statBox}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void | Promise<void>;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'whatsapp';
  disabled?: boolean;
}) {
  const bg =
    variant === 'secondary'
      ? Colors.primaryDark
      : variant === 'danger'
        ? Colors.danger
        : variant === 'success'
          ? Colors.success
          : variant === 'whatsapp'
            ? '#25D366'
            : Colors.primary;

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: bg }, disabled && styles.buttonDisabled]}
      onPress={() => void onPress()}
      disabled={disabled}
      activeOpacity={0.85}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Badge({
  label,
  tone = 'default',
}: {
  label: string;
  tone?: 'default' | 'success' | 'warning' | 'danger';
}) {
  const tones = {
    default: { bg: '#e8eeff', color: Colors.primary },
    success: { bg: '#dcfce7', color: Colors.success },
    warning: { bg: '#fef3c7', color: Colors.warning },
    danger: { bg: '#fee2e2', color: Colors.danger },
  };
  const t = tones[tone];

  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]}>
      <Text style={[styles.badgeText, { color: t.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: 20, paddingTop: 16 },
  scrollWithFooter: { paddingBottom: 100 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerLeft: { flex: 1 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.primaryDark, marginBottom: 4 },
  subtitle: { fontSize: 15, color: Colors.textMuted, lineHeight: 22 },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 14,
    paddingBottom: 24,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  backFooterBtn: {
    backgroundColor: Colors.primaryDark,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  backFooterText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#4f7cff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statValue: { fontSize: 26, fontWeight: '800', marginBottom: 4 },
  statLabel: { fontSize: 12, color: Colors.textMuted, textAlign: 'center' },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8,
  },
  badgeText: { fontSize: 12, fontWeight: '700' },
});
