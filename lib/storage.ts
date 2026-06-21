import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData } from '@/types/database';

const STORAGE_KEY = '@smartkos_data';

export const emptyAppData: AppData = {
  penghuni: [],
  keluhan: [],
  pembayaran: [],
  booking: [],
  gateScans: [],
};

export async function loadAppData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...emptyAppData };
    const parsed = JSON.parse(raw);
    return { ...emptyAppData, ...parsed, gateScans: parsed.gateScans ?? [] };
  } catch {
    return { ...emptyAppData };
  }
}

export async function saveAppData(data: AppData) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
