import { addDays, isAfter, parseISO, setHours, setMinutes } from 'date-fns';
import notifee, { AndroidImportance, TimestampTrigger, TriggerType } from '@notifee/react-native';
import { PredictionResult, UserSettings } from '../types';

export async function refreshPeriodReminder(
  settings: UserSettings,
  prediction: PredictionResult | null,
) {
  await notifee.cancelTriggerNotifications();

  if (!settings.reminderEnabled || !prediction) {
    return;
  }

  const permission = await notifee.requestPermission();
  if (permission.authorizationStatus < 1) {
    return;
  }

  const reminderDate = setMinutes(
    setHours(addDays(parseISO(prediction.windowStartDate), -settings.reminderDaysBefore), 9),
    0,
  );

  if (!isAfter(reminderDate, new Date())) {
    return;
  }

  const channelId = await notifee.createChannel({
    id: 'period-reminders',
    name: 'Private reminders',
    importance: AndroidImportance.DEFAULT,
  });

  const trigger: TimestampTrigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: reminderDate.getTime(),
  };

  await notifee.createTriggerNotification(
    {
      title: 'My Period: Tracker',
      body: settings.privateNotificationText,
      android: {
        channelId,
        pressAction: { id: 'default' },
      },
    },
    trigger,
  );
}
