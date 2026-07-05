import { calculatePrediction } from '../src/utils/predictions';
import { PeriodEntry, UserSettings } from '../src/types';

const testSettings: UserSettings = {
  averageCycleLength: 28,
  averagePeriodLength: 5,
  reminderEnabled: true,
  reminderDaysBefore: 2,
  privateNotificationText: 'Your period may start soon',
  onboardingCompleted: true,
  appLockEnabled: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function entry(id: string, startDate: string, endDate: string): PeriodEntry {
  return {
    id,
    startDate,
    endDate,
    bleedingDays: [startDate, endDate],
    createdAt: `${startDate}T12:00:00.000Z`,
    updatedAt: `${endDate}T12:00:00.000Z`,
  };
}

test('predicts from user average when only one period is logged', () => {
  const prediction = calculatePrediction(
    [entry('1', '2026-06-01', '2026-06-05')],
    testSettings,
  );

  expect(prediction?.predictedStartDate).toBe('2026-06-29');
  expect(prediction?.windowStartDate).toBe('2026-06-27');
  expect(prediction?.windowEndDate).toBe('2026-07-01');
  expect(prediction?.confidenceLevel).toBe('low');
});

test('uses recent start-to-start cycle lengths when available', () => {
  const prediction = calculatePrediction(
    [
      entry('1', '2026-03-01', '2026-03-05'),
      entry('2', '2026-03-30', '2026-04-03'),
      entry('3', '2026-04-27', '2026-05-01'),
      entry('4', '2026-05-25', '2026-05-29'),
    ],
    testSettings,
  );

  expect(prediction?.averageCycleLengthUsed).toBe(28);
  expect(prediction?.predictedStartDate).toBe('2026-06-22');
  expect(prediction?.confidenceLevel).toBe('higher');
});
