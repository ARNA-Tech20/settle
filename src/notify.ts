import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const DAILY_ID = 'settle-daily';

const LINES = [
  'A few slow breaths? Your shoulders will thank you.',
  'Time to settle. Five quiet minutes are waiting.',
  'Check in with your body — how does it feel right now?',
];

export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Schedules (or cancels, when on is false) the one daily practice reminder. Returns whether it is now on. */
export async function setDailyReminder(on: boolean, hour: number, minute: number): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    await Notifications.cancelScheduledNotificationAsync(DAILY_ID);
  } catch {}
  if (!on) return false;
  if (!(await ensurePermission())) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_ID,
    content: { title: 'Settle', body: LINES[new Date().getDay() % LINES.length] },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
  return true;
}
