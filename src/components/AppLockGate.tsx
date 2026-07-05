import React, { PropsWithChildren, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { colors, spacing } from '../constants/theme';
import { usePeriod } from '../data/PeriodContext';
import { unlockWithDeviceSecurity } from '../services/appLock';

const LOCK_AFTER_MS = 60 * 1000;

export function AppLockGate({ children }: PropsWithChildren) {
  const { settings } = usePeriod();
  const [unlocked, setUnlocked] = useState(!settings.appLockEnabled);
  const backgroundedAt = useRef<number | null>(null);

  useEffect(() => {
    setUnlocked(!settings.appLockEnabled);
  }, [settings.appLockEnabled]);

  useEffect(() => {
    function handleAppState(nextState: AppStateStatus) {
      if (!settings.appLockEnabled) {
        return;
      }

      if (nextState === 'background') {
        backgroundedAt.current = Date.now();
      }

      if (
        nextState === 'active' &&
        backgroundedAt.current &&
        Date.now() - backgroundedAt.current > LOCK_AFTER_MS
      ) {
        setUnlocked(false);
      }
    }

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription.remove();
  }, [settings.appLockEnabled]);

  async function handleUnlock() {
    const success = await unlockWithDeviceSecurity();
    if (success) {
      setUnlocked(true);
      backgroundedAt.current = null;
    }
  }

  if (!settings.appLockEnabled || unlocked) {
    return <>{children}</>;
  }

  return (
    <View style={styles.container}>
      <AppText variant="title">My Period: Tracker</AppText>
      <AppText muted>Unlock with your device security to continue.</AppText>
      <Button onPress={handleUnlock}>Unlock</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
});
