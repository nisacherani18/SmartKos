import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthUser } from '@/types/database';

const SESSION_KEY = '@smart_session';

export async function saveAuthSession(user: AuthUser | null) {
  if (user) {
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    await AsyncStorage.removeItem(SESSION_KEY);
  }
}

export async function loadAuthSession(): Promise<AuthUser | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
