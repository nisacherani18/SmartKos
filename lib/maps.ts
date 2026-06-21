import { Linking, Platform } from 'react-native';
import { KOSAN_MAPS } from '@/constants/smartkos';

export function openKosanMaps() {
  const { latitude, longitude, label } = KOSAN_MAPS;
  const url =
    Platform.OS === 'ios'
      ? `maps:0,0?q=${encodeURIComponent(label)}@${latitude},${longitude}`
      : Platform.OS === 'android'
        ? `geo:${latitude},${longitude}?q=${latitude},${longitude}(${encodeURIComponent(label)})`
        : `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

  Linking.openURL(url);
}
