import { addDays, differenceInCalendarDays, parseISO } from 'date-fns';
import { PeriodEntry, PredictionResult, UserSettings } from '../types';
import { inclusiveLength, toISODate } from './dates';

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function getSortedEntries(entries: PeriodEntry[]) {
  return [...entries].sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export function getRecentCycleLengths(entries: PeriodEntry[]) {
  const sorted = getSortedEntries(entries).filter(entry => entry.startDate);
  const lengths: number[] = [];

  for (let index = 0; index < sorted.length - 1; index += 1) {
    const start = parseISO(sorted[index].startDate);
    const nextStart = parseISO(sorted[index + 1].startDate);
    const length = differenceInCalendarDays(nextStart, start);

    if (length > 0) {
      lengths.push(length);
    }
  }

  return lengths.slice(-6);
}

export function getAveragePeriodLength(entries: PeriodEntry[], fallback: number) {
  const completedLengths = getSortedEntries(entries)
    .map(entry => inclusiveLength(entry.startDate, entry.endDate))
    .filter((length): length is number => Boolean(length && length > 0))
    .slice(-6);

  return completedLengths.length > 0 ? average(completedLengths) : fallback;
}

export function getConfidenceLevel(entries: PeriodEntry[]): PredictionResult['confidenceLevel'] {
  const loggedStarts = getSortedEntries(entries).filter(entry => entry.startDate).length;

  if (loggedStarts >= 4) {
    return 'higher';
  }

  if (loggedStarts >= 2) {
    return 'medium';
  }

  return 'low';
}

export function getConfidenceLabel(confidenceLevel?: PredictionResult['confidenceLevel']) {
  switch (confidenceLevel) {
    case 'higher':
      return 'Higher confidence estimate';
    case 'medium':
      return 'Medium confidence estimate';
    default:
      return 'Low confidence estimate';
  }
}

export function calculatePrediction(
  entries: PeriodEntry[],
  settings: UserSettings,
): PredictionResult | null {
  const sorted = getSortedEntries(entries).filter(entry => entry.startDate);
  const lastEntry = sorted[sorted.length - 1];

  if (!lastEntry) {
    return null;
  }

  // Version one uses transparent date math: recent start-to-start cycle lengths
  // drive the next estimate, with user-entered averages as the fallback.
  const recentCycleLengths = getRecentCycleLengths(sorted);
  const cycleLengthsForPrediction = recentCycleLengths.slice(-6).slice(-3);
  const averageCycleLengthUsed =
    cycleLengthsForPrediction.length > 0
      ? average(cycleLengthsForPrediction)
      : settings.averageCycleLength;
  const averagePeriodLengthUsed = getAveragePeriodLength(sorted, settings.averagePeriodLength);

  const predictedStart = addDays(parseISO(lastEntry.startDate), averageCycleLengthUsed);
  const predictedEnd = addDays(predictedStart, averagePeriodLengthUsed - 1);

  return {
    predictedStartDate: toISODate(predictedStart),
    predictedEndDate: toISODate(predictedEnd),
    windowStartDate: toISODate(addDays(predictedStart, -2)),
    windowEndDate: toISODate(addDays(predictedStart, 2)),
    averageCycleLengthUsed,
    averagePeriodLengthUsed,
    confidenceLevel: getConfidenceLevel(sorted),
  };
}
