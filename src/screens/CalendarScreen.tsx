import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { AppText } from '../components/AppText';
import { AdBanner } from '../ads/AdBanner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { colors, radius, spacing } from '../constants/theme';
import { usePeriod } from '../data/PeriodContext';
import { formatDisplayDate, toISODate, todayISO } from '../utils/dates';

const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function CalendarScreen() {
  const {
    entries,
    prediction,
    markBleedingDay,
    setPeriodStartForDay,
    setPeriodEndForDay,
  } = usePeriod();
  const [visibleMonth, setVisibleMonth] = useState(startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(todayISO());

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(visibleMonth));
    const end = endOfWeek(endOfMonth(visibleMonth));
    return eachDayOfInterval({ start, end });
  }, [visibleMonth]);

  const loggedDays = useMemo(
    () => new Set(entries.flatMap(entry => entry.bleedingDays)),
    [entries],
  );

  function isPredictedWindow(isoDate: string) {
    return Boolean(
      prediction &&
        isoDate >= prediction.windowStartDate &&
        isoDate <= prediction.windowEndDate,
    );
  }

  async function runAction(action: 'start' | 'end' | 'bleeding') {
    if (action === 'start') {
      await setPeriodStartForDay(selectedDate);
    } else if (action === 'end') {
      await setPeriodEndForDay(selectedDate);
    } else {
      await markBleedingDay(selectedDate);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="title">Calendar</AppText>
        <AppText muted>Tap a day to update your private log.</AppText>
      </View>

      <Card style={styles.calendarCard}>
        <View style={styles.monthHeader}>
          <Button variant="quiet" onPress={() => setVisibleMonth(subMonths(visibleMonth, 1))}>
            Previous
          </Button>
          <AppText variant="subtitle">{format(visibleMonth, 'MMMM yyyy')}</AppText>
          <Button variant="quiet" onPress={() => setVisibleMonth(addMonths(visibleMonth, 1))}>
            Next
          </Button>
        </View>

        <View style={styles.weekRow}>
          {weekDays.map((day, index) => (
            <AppText key={`${day}-${index}`} variant="caption" style={styles.weekLabel}>
              {day}
            </AppText>
          ))}
        </View>

        <View style={styles.grid}>
          {days.map(day => {
            const isoDate = toISODate(day);
            const selected = selectedDate === isoDate;
            const logged = loggedDays.has(isoDate);
            const predicted = isPredictedWindow(isoDate);
            const today = isoDate === todayISO();
            const outsideMonth = !isSameMonth(day, visibleMonth);

            return (
              <Button
                key={isoDate}
                variant="quiet"
                onPress={() => setSelectedDate(isoDate)}
                style={[
                  styles.day,
                  outsideMonth && styles.outsideMonth,
                  predicted && styles.predictedDay,
                  logged && styles.loggedDay,
                  today && styles.today,
                  selected && styles.selectedDay,
                ]}>
                {format(day, 'd')}
              </Button>
            );
          })}
        </View>
      </Card>

      <Card style={styles.detailCard}>
        <AppText variant="subtitle">{formatDisplayDate(selectedDate)}</AppText>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, styles.loggedDot]} />
          <AppText variant="caption" muted>
            Logged period day
          </AppText>
          <View style={[styles.legendDot, styles.predictedDot]} />
          <AppText variant="caption" muted>
            Estimated window
          </AppText>
        </View>
        <View style={styles.actions}>
          <Button onPress={() => runAction('start')}>Mark period start</Button>
          <Button variant="secondary" onPress={() => runAction('end')}>
            Mark period end
          </Button>
          <Button variant="secondary" onPress={() => runAction('bleeding')}>
            Mark bleeding day
          </Button>
        </View>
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
  calendarCard: {
    gap: spacing.md,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekLabel: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  day: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    minHeight: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderRadius: radius.sm,
  },
  outsideMonth: {
    opacity: 0.34,
  },
  predictedDay: {
    backgroundColor: '#F4D8D1',
  },
  loggedDay: {
    backgroundColor: colors.accent,
  },
  today: {
    borderWidth: 2,
    borderColor: colors.today,
  },
  selectedDay: {
    borderWidth: 2,
    borderColor: colors.plum,
  },
  detailCard: {
    gap: spacing.md,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  loggedDot: {
    backgroundColor: colors.accent,
  },
  predictedDot: {
    backgroundColor: '#F4D8D1',
  },
  actions: {
    gap: spacing.sm,
  },
});
