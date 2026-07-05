import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../components/AppText';
import { AdBanner } from '../ads/AdBanner';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Screen } from '../components/Screen';
import { colors, spacing } from '../constants/theme';
import { usePeriod } from '../data/PeriodContext';
import { formatDisplayDate, inclusiveLength } from '../utils/dates';
import {
  getAveragePeriodLength,
  getRecentCycleLengths,
  getSortedEntries,
} from '../utils/predictions';

export function HistoryScreen() {
  const { entries, settings } = usePeriod();
  const sortedEntries = getSortedEntries(entries).reverse();
  const cycleLengths = getRecentCycleLengths(entries);
  const averageCycle =
    cycleLengths.length > 0
      ? Math.round(cycleLengths.reduce((sum, length) => sum + length, 0) / cycleLengths.length)
      : settings.averageCycleLength;
  const averagePeriod = getAveragePeriodLength(entries, settings.averagePeriodLength);

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="title">History</AppText>
        <AppText muted>Simple cycle records stored on this device.</AppText>
      </View>

      <AdBanner placement="top" />

      <Card style={styles.summary}>
        <View style={styles.summaryItem}>
          <AppText variant="caption" muted>
            Average cycle length
          </AppText>
          <AppText variant="subtitle">{averageCycle} days</AppText>
        </View>
        <View style={styles.summaryItem}>
          <AppText variant="caption" muted>
            Average period length
          </AppText>
          <AppText variant="subtitle">{averagePeriod} days</AppText>
        </View>
      </Card>

      {sortedEntries.length === 0 ? (
        <Card>
          <EmptyState
            title="No cycles logged"
            body="Your logged start and end dates will appear here."
          />
        </Card>
      ) : (
        sortedEntries.map((entry, index) => {
          const periodLength = inclusiveLength(entry.startDate, entry.endDate);
          const nextOlder = sortedEntries[index + 1];
          const cycleLength = nextOlder
            ? Math.abs(
                Math.round(
                  (new Date(entry.startDate).getTime() - new Date(nextOlder.startDate).getTime()) /
                    86400000,
                ),
              )
            : undefined;

          return (
            <Card key={entry.id} style={styles.entryCard}>
              <View style={styles.entryRow}>
                <AppText variant="label">Start</AppText>
                <AppText>{formatDisplayDate(entry.startDate)}</AppText>
              </View>
              <View style={styles.entryRow}>
                <AppText variant="label">End</AppText>
                <AppText>{formatDisplayDate(entry.endDate)}</AppText>
              </View>
              <View style={styles.divider} />
              <View style={styles.entryRow}>
                <AppText variant="caption" muted>
                  Period length
                </AppText>
                <AppText variant="caption">{periodLength ? `${periodLength} days` : 'Open'}</AppText>
              </View>
              <View style={styles.entryRow}>
                <AppText variant="caption" muted>
                  Cycle length
                </AppText>
                <AppText variant="caption">
                  {cycleLength ? `${cycleLength} days` : 'Needs another start date'}
                </AppText>
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  summary: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  summaryItem: {
    flex: 1,
    gap: spacing.xs,
  },
  entryCard: {
    gap: spacing.sm,
  },
  entryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
});
