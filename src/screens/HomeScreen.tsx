import React from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { differenceInCalendarDays, parseISO } from 'date-fns';
import { AppText } from '../components/AppText';
import { AdBanner } from '../ads/AdBanner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Screen } from '../components/Screen';
import { TextField } from '../components/TextField';
import { colors, spacing } from '../constants/theme';
import { usePeriod } from '../data/PeriodContext';
import { formatDisplayDate, todayISO } from '../utils/dates';
import { getConfidenceLabel, getSortedEntries } from '../utils/predictions';

export function HomeScreen() {
  const { entries, prediction, markPeriodStarted, markPeriodEnded } = usePeriod();
  const [pendingAction, setPendingAction] = React.useState<'start' | 'end' | null>(null);
  const [actionDate, setActionDate] = React.useState(todayISO());
  const sortedEntries = getSortedEntries(entries);
  const latestEntry = sortedEntries[sortedEntries.length - 1];
  const currentCycleDay = latestEntry
    ? differenceInCalendarDays(parseISO(todayISO()), parseISO(latestEntry.startDate)) + 1
    : undefined;
  const daysUntil = prediction
    ? differenceInCalendarDays(parseISO(prediction.predictedStartDate), parseISO(todayISO()))
    : undefined;

  function openAction(action: 'start' | 'end') {
    setActionDate(todayISO());
    setPendingAction(action);
  }

  async function confirmAction() {
    if (pendingAction === 'start') {
      await markPeriodStarted(actionDate);
      Alert.alert('Logged', 'Period start date saved.');
    }

    if (pendingAction === 'end') {
      await markPeriodEnded(actionDate);
      Alert.alert('Logged', 'Period end date saved.');
    }

    setPendingAction(null);
  }

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="title">My Period: Tracker</AppText>
        <AppText muted>Stored privately on your device.</AppText>
      </View>

      {prediction ? (
        <Card style={styles.heroCard}>
          <AppText variant="caption" style={styles.confidence}>
            {getConfidenceLabel(prediction.confidenceLevel)}
          </AppText>
          <AppText variant="subtitle">Predicted next period</AppText>
          <AppText variant="title" style={styles.dateText}>
            {formatDisplayDate(prediction.predictedStartDate)}
          </AppText>
          <View style={styles.metricGrid}>
            <View style={styles.metric}>
              <AppText variant="caption" muted>
                Estimated window
              </AppText>
              <AppText variant="label">
                {formatDisplayDate(prediction.windowStartDate)} to{' '}
                {formatDisplayDate(prediction.windowEndDate)}
              </AppText>
            </View>
            <View style={styles.metric}>
              <AppText variant="caption" muted>
                Days until estimate
              </AppText>
              <AppText variant="label">
                {typeof daysUntil === 'number'
                  ? daysUntil >= 0
                    ? `${daysUntil} day${daysUntil === 1 ? '' : 's'}`
                    : 'Window may have started'
                  : 'Not available'}
              </AppText>
            </View>
            <View style={styles.metric}>
              <AppText variant="caption" muted>
                Current cycle day
              </AppText>
              <AppText variant="label">{currentCycleDay ?? 'Not available'}</AppText>
            </View>
          </View>
        </Card>
      ) : (
        <Card>
          <EmptyState
            title="No estimate yet"
            body="Log your latest period start date to see a private estimate."
          />
        </Card>
      )}

      <View style={styles.actions}>
        <Button onPress={() => openAction('start')}>Period Started</Button>
        <Button variant="secondary" onPress={() => openAction('end')}>
          Period Ended
        </Button>
      </View>

      {pendingAction ? (
        <Card style={styles.confirmCard}>
          <AppText variant="subtitle">
            {pendingAction === 'start' ? 'Confirm period start' : 'Confirm period end'}
          </AppText>
          <TextField
            label="Date"
            value={actionDate}
            onChangeText={setActionDate}
            placeholder="YYYY-MM-DD"
            autoCapitalize="none"
          />
          <View style={styles.actions}>
            <Button onPress={confirmAction}>Save</Button>
            <Button variant="secondary" onPress={() => setPendingAction(null)}>
              Cancel
            </Button>
          </View>
        </Card>
      ) : null}

      <Card>
        <AppText variant="caption" muted>
          Predictions are estimates, not guarantees. This app is not for medical, fertility,
          contraceptive, pregnancy, or diagnostic decisions.
        </AppText>
      </Card>

      <AdBanner placement="inline" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  heroCard: {
    gap: spacing.md,
  },
  confidence: {
    color: colors.accentDeep,
    fontWeight: '700',
  },
  dateText: {
    color: colors.accentDeep,
  },
  metricGrid: {
    gap: spacing.sm,
  },
  metric: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
  actions: {
    gap: spacing.sm,
  },
  confirmCard: {
    gap: spacing.md,
  },
});
