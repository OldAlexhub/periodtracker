export type ReminderDaysBefore = 1 | 2 | 3;

export type NotificationText =
  | 'Your period may start soon'
  | 'Reminder from My Period'
  | 'Private reminder';

export type ConfidenceLevel = 'low' | 'medium' | 'higher';

export type UserSettings = {
  averageCycleLength: number;
  averagePeriodLength: number;
  reminderEnabled: boolean;
  reminderDaysBefore: ReminderDaysBefore;
  privateNotificationText: NotificationText;
  onboardingCompleted: boolean;
  appLockEnabled: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PeriodEntry = {
  id: string;
  startDate: string;
  endDate: string | null;
  bleedingDays: string[];
  createdAt: string;
  updatedAt: string;
};

export type PredictionResult = {
  predictedStartDate: string;
  predictedEndDate: string;
  windowStartDate: string;
  windowEndDate: string;
  averageCycleLengthUsed: number;
  averagePeriodLengthUsed: number;
  confidenceLevel: ConfidenceLevel;
};
