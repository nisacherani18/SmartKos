import { Linking } from 'react-native';
import { WHATSAPP_CS, WHATSAPP_MESSAGE } from '@/constants/smartkos';

export function openWhatsAppCS() {
  const url = `https://wa.me/${WHATSAPP_CS}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
  Linking.openURL(url);
}
