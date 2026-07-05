import React, {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Alert } from 'react-native';
import { PeriodEntry, PredictionResult, UserSettings } from '../types';
import {
  DEFAULT_SETTINGS,
  clearAllData,
  loadEntries,
  loadSettings,
  saveEntries,
  saveSettings,
} from './storage';
import { calculatePrediction } from '../utils/predictions';
import { getISODateRange, isValidISODate, todayISO } from '../utils/dates';
import { refreshPeriodReminder } from '../services/notifications';

type PeriodContextValue = {
  entries: PeriodEntry[];
  settings: UserSettings;
  prediction: PredictionResult | null;
  loading: boolean;
  completeOnboarding: (input: {
    startDate: string;
    endDate: string;
    averageCycleLength: number;
    averagePeriodLength: number;
    reminderEnabled: boolean;
    reminderDaysBefore: UserSettings['reminderDaysBefore'];
    appLockEnabled: boolean;
  }) => Promise<{ ok: true } | { ok: false; message: string }>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  markPeriodStarted: (date?: string) => Promise<void>;
  markPeriodEnded: (date?: string) => Promise<void>;
  markBleedingDay: (date: string) => Promise<void>;
  setPeriodStartForDay: (date: string) => Promise<void>;
  setPeriodEndForDay: (date: string) => Promise<void>;
  deleteAll: () => Promise<void>;
};

const PeriodContext = createContext<PeriodContextValue | undefined>(undefined);

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeEntries(entries: PeriodEntry[]) {
  return [...entries].sort((a, b) => a.startDate.localeCompare(b.startDate));
}

function findLatestEntry(entries: PeriodEntry[]) {
  const sorted = normalizeEntries(entries);
  return sorted[sorted.length - 1];
}

export function PeriodProvider({ children }: PropsWithChildren) {
  const [settings, setSettingsState] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [entries, setEntriesState] = useState<PeriodEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const prediction = useMemo(() => calculatePrediction(entries, settings), [entries, settings]);

  useEffect(() => {
    async function hydrate() {
      try {
        const [storedSettings, storedEntries] = await Promise.all([loadSettings(), loadEntries()]);
        setSettingsState(storedSettings);
        setEntriesState(normalizeEntries(storedEntries));
      } catch {
        Alert.alert('Unable to load data', 'Your stored data could not be loaded on this device.');
      } finally {
        setLoading(false);
      }
    }

    hydrate();
  }, []);

  useEffect(() => {
    if (!loading) {
      refreshPeriodReminder(settings, prediction).catch(() => undefined);
    }
  }, [loading, prediction, settings]);

  const persistSettings = useCallback(async (nextSettings: UserSettings) => {
    setSettingsState(nextSettings);
    await saveSettings(nextSettings);
  }, []);

  const persistEntries = useCallback(async (nextEntries: PeriodEntry[]) => {
    const normalized = normalizeEntries(nextEntries);
    setEntriesState(normalized);
    await saveEntries(normalized);
  }, []);

  const completeOnboarding = useCallback<PeriodContextValue['completeOnboarding']>(
    async input => {
      if (!isValidISODate(input.startDate) || !isValidISODate(input.endDate)) {
        return { ok: false, message: 'Enter dates in YYYY-MM-DD format.' };
      }

      if (input.endDate < input.startDate) {
        return { ok: false, message: 'The end date cannot be before the start date.' };
      }

      const now = new Date().toISOString();
      const firstEntry: PeriodEntry = {
        id: createId(),
        startDate: input.startDate,
        endDate: input.endDate,
        bleedingDays: getISODateRange(input.startDate, input.endDate),
        createdAt: now,
        updatedAt: now,
      };

      await persistEntries([firstEntry]);
      await persistSettings({
        ...settings,
        averageCycleLength: input.averageCycleLength,
        averagePeriodLength: input.averagePeriodLength,
        reminderEnabled: input.reminderEnabled,
        reminderDaysBefore: input.reminderDaysBefore,
        appLockEnabled: input.appLockEnabled,
        onboardingCompleted: true,
        updatedAt: now,
      });

      return { ok: true };
    },
    [persistEntries, persistSettings, settings],
  );

  const updateSettings = useCallback<PeriodContextValue['updateSettings']>(
    async patch => {
      await persistSettings({ ...settings, ...patch, updatedAt: new Date().toISOString() });
    },
    [persistSettings, settings],
  );

  const markPeriodStarted = useCallback<PeriodContextValue['markPeriodStarted']>(
    async (date = todayISO()) => {
      const now = new Date().toISOString();
      const nextEntry: PeriodEntry = {
        id: createId(),
        startDate: date,
        endDate: null,
        bleedingDays: [date],
        createdAt: now,
        updatedAt: now,
      };

      await persistEntries([...entries, nextEntry]);
    },
    [entries, persistEntries],
  );

  const markPeriodEnded = useCallback<PeriodContextValue['markPeriodEnded']>(
    async (date = todayISO()) => {
      const latest = findLatestEntry(entries);
      const now = new Date().toISOString();

      if (!latest || latest.startDate > date) {
        await persistEntries([
          ...entries,
          {
            id: createId(),
            startDate: date,
            endDate: date,
            bleedingDays: [date],
            createdAt: now,
            updatedAt: now,
          },
        ]);
        return;
      }

      await persistEntries(
        entries.map(entry =>
          entry.id === latest.id
            ? {
                ...entry,
                endDate: date,
                bleedingDays: Array.from(
                  new Set([...entry.bleedingDays, ...getISODateRange(entry.startDate, date)]),
                ).sort(),
                updatedAt: now,
              }
            : entry,
        ),
      );
    },
    [entries, persistEntries],
  );

  const markBleedingDay = useCallback<PeriodContextValue['markBleedingDay']>(
    async date => {
      const latest = findLatestEntry(entries);
      const now = new Date().toISOString();

      if (!latest) {
        await markPeriodStarted(date);
        return;
      }

      await persistEntries(
        entries.map(entry =>
          entry.id === latest.id
            ? {
                ...entry,
                bleedingDays: Array.from(new Set([...entry.bleedingDays, date])).sort(),
                updatedAt: now,
              }
            : entry,
        ),
      );
    },
    [entries, markPeriodStarted, persistEntries],
  );

  const setPeriodStartForDay = useCallback<PeriodContextValue['setPeriodStartForDay']>(
    async date => {
      await markPeriodStarted(date);
    },
    [markPeriodStarted],
  );

  const setPeriodEndForDay = useCallback<PeriodContextValue['setPeriodEndForDay']>(
    async date => {
      await markPeriodEnded(date);
    },
    [markPeriodEnded],
  );

  const deleteAll = useCallback(async () => {
    await clearAllData();
    setSettingsState(DEFAULT_SETTINGS);
    setEntriesState([]);
  }, []);

  const value = useMemo(
    () => ({
      entries,
      settings,
      prediction,
      loading,
      completeOnboarding,
      updateSettings,
      markPeriodStarted,
      markPeriodEnded,
      markBleedingDay,
      setPeriodStartForDay,
      setPeriodEndForDay,
      deleteAll,
    }),
    [
      entries,
      settings,
      prediction,
      loading,
      completeOnboarding,
      updateSettings,
      markPeriodStarted,
      markPeriodEnded,
      markBleedingDay,
      setPeriodStartForDay,
      setPeriodEndForDay,
      deleteAll,
    ],
  );

  return <PeriodContext.Provider value={value}>{children}</PeriodContext.Provider>;
}

export function usePeriod() {
  const value = useContext(PeriodContext);

  if (!value) {
    throw new Error('usePeriod must be used inside PeriodProvider');
  }

  return value;
}
