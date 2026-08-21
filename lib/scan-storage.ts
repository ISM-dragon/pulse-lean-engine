import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ScanResult } from "@/lib/scanner";

const key = "pulse-scan-history-v1";

export async function loadHistory(): Promise<ScanResult[]> {
  try {
    const stored = await AsyncStorage.getItem(key);
    const data = stored ? JSON.parse(stored) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function saveScan(result: ScanResult) {
  const next = [result, ...(await loadHistory())].slice(0, 25);
  await AsyncStorage.setItem(key, JSON.stringify(next));
  return next;
}

export const clearHistory = () => AsyncStorage.removeItem(key);
