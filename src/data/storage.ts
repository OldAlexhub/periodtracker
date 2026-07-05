import AsyncStorage from '@react-native-async-storage/async-storage';
import { PeriodEntry, UserSettings } from '../types';

const SETTINGS_KEY = 'my-period-tracker/settings';
const ENTRIES_KEY = 'my-period-tracker/period-entries';
const now = new Date().toISOString();

export const DEFAULT_SETTINGS: UserSettings = {
  averageCycleLength: 28,
  averagePeriodLength: 5,
  reminderEnabled: false,
  reminderDaysBefore: 1,
  privateNotificationText: 'Private reminder',
  onboardingCompleted: false,
  appLockEnabled: false,
  createdAt: now,
  updatedAt: now,
};

export const ENABLE_SAMPLE_DATA = false;

const sampleEntries: PeriodEntry[] = [
  {
    id: 'sample-1',
    startDate: '2026-03-10',
    endDate: '2026-03-14',
    bleedingDays: ['2026-03-10', '2026-03-11', '2026-03-12', '2026-03-13', '2026-03-14'],
    createdAt: '2026-03-10T12:00:00.000Z',
    updatedAt: '2026-03-14T12:00:00.000Z',
  },
  {
    id: 'sample-2',
    startDate: '2026-04-07',
    endDate: '2026-04-11',
    bleedingDays: ['2026-04-07', '2026-04-08', '2026-04-09', '2026-04-10', '2026-04-11'],
    createdAt: '2026-04-07T12:00:00.000Z',
    updatedAt: '2026-04-11T12:00:00.000Z',
  },
];

export async function loadSettings() {
  const stored = await AsyncStorage.getItem(SETTINGS_KEY);

  if (!stored) {
    return DEFAULT_SETTINGS;
  }

  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: UserSettings) {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function loadEntries() {
  const stored = await AsyncStorage.getItem(ENTRIES_KEY);

  if (stored) {
    try {
      return JSON.parse(stored) as PeriodEntry[];
    } catch {
      return [];
    }
  }

  return ENABLE_SAMPLE_DATA ? sampleEntries : [];
}

export async function saveEntries(entries: PeriodEntry[]) {
  await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
}

export async function clearAllData() {
  await Promise.all([AsyncStorage.removeItem(SETTINGS_KEY), AsyncStorage.removeItem(ENTRIES_KEY)]);
}
