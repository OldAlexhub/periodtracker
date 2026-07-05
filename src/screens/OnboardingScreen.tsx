import React, { useState } from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';
import { subDays } from 'date-fns';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { SegmentedControl } from '../components/SegmentedControl';
import { TextField } from '../components/TextField';
import { colors, spacing } from '../constants/theme';
import { usePeriod } from '../data/PeriodContext';
import { ReminderDaysBefore } from '../types';
import { toISODate, todayISO } from '../utils/dates';
import { canUseDeviceLock } from '../services/appLock';

export function OnboardingScreen() {
  const { completeOnboarding } = usePeriod();
  const [startDate, setStartDate] = useState(toISODate(subDays(new Date(), 5)));
  const [endDate, setEndDate] = useState(todayISO());
  const [averageCycleLength, setAverageCycleLength] = useState('28');
  const [averagePeriodLength, setAveragePeriodLength] = useState('5');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderDaysBefore, setReminderDaysBefore] = useState<ReminderDaysBefore>(2);
  const [appLockEnabled, setAppLockEnabled] = useState(false);
  const [saving, setSaving] = useState(false);

  const cycleNumber = Number(averageCycleLength);
  const periodNumber = Number(averagePeriodLength);
  const cycleWarning =
    cycleNumber > 0 && (cycleNumber < 21 || cycleNumber > 45)
      ? 'This is outside many common cycle ranges. You can still save it.'
      : undefined;
  const periodWarning =
    periodNumber > 0 && (periodNumber < 2 || periodNumber > 10)
      ? 'This is outside many common period ranges. You can still save it.'
      : undefined;

  async function handleStart() {
    if (!cycleNumber || !periodNumber) {
      Alert.alert('Check averages', 'Average lengths need to be positive numbers.');
      return;
    }

    setSaving(true);
    const result = await completeOnboarding({
      startDate,
      endDate,
      averageCycleLength: cycleNumber,
      averagePeriodLength: periodNumber,
        reminderEnabled,
        reminderDaysBefore,
        appLockEnabled,
      });
    setSaving(false);

    if (!result.ok) {
      Alert.alert('Check dates', result.message);
    }
  }

  return (
    <Screen extraBottomSpace={0}>
      <View style={styles.header}>
        <AppText variant="title">My Period: Tracker</AppText>
        <AppText muted>Private period predictions</AppText>
      </View>

      <Card style={styles.card}>
        <TextField
          label="Last period start date"
          value={startDate}
          onChangeText={setStartDate}
          placeholder="YYYY-MM-DD"
          autoCapitalize="none"
        />
        <TextField
          label="Last period end date"
          value={endDate}
          onChangeText={setEndDate}
          placeholder="YYYY-MM-DD"
          autoCapitalize="none"
        />
        <TextField
          label="Average cycle length"
          value={averageCycleLength}
          onChangeText={setAverageCycleLength}
          keyboardType="number-pad"
          helper={cycleWarning}
        />
        <TextField
          label="Average period length"
          value={averagePeriodLength}
          onChangeText={setAveragePeriodLength}
          keyboardType="number-pad"
          helper={periodWarning}
        />
        <View style={styles.row}>
          <View style={styles.rowText}>
            <AppText variant="label">Reminder</AppText>
            <AppText variant="caption" muted>
              Local notification only
            </AppText>
          </View>
          <Switch
            value={reminderEnabled}
            onValueChange={setReminderEnabled}
            trackColor={{ false: colors.border, true: colors.accentSoft }}
            thumbColor={reminderEnabled ? colors.accent : colors.surface}
          />
        </View>
        {reminderEnabled ? (
          <SegmentedControl
            value={reminderDaysBefore}
            onChange={setReminderDaysBefore}
            options={[
              { label: '1 day', value: 1 },
              { label: '2 days', value: 2 },
              { label: '3 days', value: 3 },
            ]}
          />
        ) : null}
        <View style={styles.row}>
          <View style={styles.rowText}>
            <AppText variant="label">Optional app lock</AppText>
            <AppText variant="caption" muted>
              Uses your device lock. No password is stored by the app.
            </AppText>
          </View>
          <Switch
            value={appLockEnabled}
            onValueChange={async value => {
              if (value) {
                const available = await canUseDeviceLock();
                if (!available) {
                  Alert.alert(
                    'Device lock unavailable',
                    'Set up a device screen lock or biometric unlock before enabling app lock.',
                  );
                  return;
                }
              }
              setAppLockEnabled(value);
            }}
            trackColor={{ false: colors.border, true: colors.accentSoft }}
            thumbColor={appLockEnabled ? colors.accent : colors.surface}
          />
        </View>
        <AppText variant="caption" muted>
          Predictions are estimates based on the dates you enter. This app is not intended for
          medical, fertility, contraceptive, or diagnostic use.
        </AppText>
        <Button onPress={handleStart} disabled={saving}>
          Start tracking
        </Button>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  card: {
    gap: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
  },
});
