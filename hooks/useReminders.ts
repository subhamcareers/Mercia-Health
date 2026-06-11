import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

// This tells Android: Even if the user is looking at the app right now, 
// drop the notification from the top of the screen and play a sound.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export function useReminders() {
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    setupPermissions();
  }, []);

  const setupPermissions = async () => {
    // Android 8.0+ requires a dedicated "Channel" for notifications
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('health-alerts', {
        name: 'Health & Meds Reminders',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    setHasPermission(finalStatus === 'granted');
  };

  const scheduleDailyReminder = async (title: string, body: string, hour: number, minute: number) => {
    if (!hasPermission) {
      console.warn("Notification permissions not granted.");
      return;
    }
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Schedule the recurring alarm
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      },
      trigger: {
        hour,
        minute,
        repeats: true,
      },
    });
    
    console.log(`Reminder set for ${hour}:${minute < 10 ? '0'+minute : minute}`);
  };

  const testInstantNotification = async () => {
    if (!hasPermission) return;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "💊 Time for your check-in!",
        body: "Take a second to log your vitals and pain levels for today.",
        sound: true,
      },
      trigger: null, // null means "fire immediately"
    });
  };

  const cancelAllReminders = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return { hasPermission, scheduleDailyReminder, testInstantNotification, cancelAllReminders };
}