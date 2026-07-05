import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { AppText } from '../components/AppText';
import { AdBanner } from '../ads/AdBanner';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { SegmentedControl } from '../components/SegmentedControl';
import { colors, spacing } from '../constants/theme';
import { usePeriod } from '../data/PeriodContext';
import { NotificationText, ReminderDaysBefore } from '../types';

const notificationOptions: NotificationText[] = [
  'Your period may start soon',
  'Reminder from My Period',
  'Private reminder',
];

export function RemindersScreen() {
  const { settings, updateSettings, prediction } = usePeriod();

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="title">Reminders</AppText>
        <AppText muted>Local notifications only. No server push notifications.</AppText>
      </View>

      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <AppText variant="label">Period reminder</AppText>
            <AppText variant="caption" muted>
              Refreshes when logged dates change
            </AppText>
          </View>
          <Switch
            value={settings.reminderEnabled}
            onValueChange={value => updateSettings({ reminderEnabled: value })}
            trackColor={{ false: colors.border, true: colors.accentSoft }}
            thumbColor={settings.reminderEnabled ? colors.accent : colors.surface}
          />
        </View>
      </Card>

      {settings.reminderEnabled ? (
        <>
          <Card style={styles.card}>
            <AppText variant="subtitle">Timing</AppText>
            <SegmentedControl<ReminderDaysBefore>
              value={settings.reminderDaysBefore}
              onChange={value => updateSettings({ reminderDaysBefore: value })}
              options={[
                { label: '1 day before', value: 1 },
                { label: '2 days before', value: 2 },
                { label: '3 days before', value: 3 },
              ]}
            />
            <AppText variant="caption" muted>
              Reminders are scheduled before the estimated window.
            </AppText>
          </Card>

          <Card style={styles.card}>
            <AppText variant="subtitle">Private wording</AppText>
            <SegmentedControl<NotificationText>
              value={settings.privateNotificationText}
              onChange={value => updateSettings({ privateNotificationText: value })}
              options={notificationOptions.map(value => ({ label: value, value }))}
            />
          </Card>
        </>
      ) : null}

      <Card>
        <AppText variant="caption" muted>
          {prediction
            ? 'The next reminder will use your current estimated window.'
            : 'Log a period start date before reminders can be scheduled.'}
        </AppText>
      </Card>

      <AdBanner placement="bottom" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  card: {
    gap: spacing.md,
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
