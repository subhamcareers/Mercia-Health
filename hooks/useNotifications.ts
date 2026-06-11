import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

// Tell the app how to handle notifications while the app is open (foreground)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export function useNotifications() {
  useEffect(() => {
    // Ask for permission when the app loads
    async function requestPermissions() {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Notification permissions denied.');
      }
    }
    requestPermissions();
  }, []);

  const scheduleStreakReminder = async () => {
    // 1. Cancel old reminders so they don't stack up and spam the user
    await Notifications.cancelAllScheduledNotificationsAsync();

    // 2. Schedule the next reminder for 24 hours from now
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🛡️ The Mercia Council Awaits!",
        body: "Your daily health streak is at risk! Log your stats to maintain your power level.",
        sound: true,
      },
      trigger: { seconds: 86400 }, // 86400 seconds = 24 hours
    });
  };

  const triggerVictoryAlert = async () => {
    // An immediate notification you can use for testing or "Level Up" events
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "⚔️ Quest Complete!",
        body: "Daily record secured. Your streak is safe.",
        sound: true,
      },
      trigger: null, // null means trigger instantly
    });
  };

  return { scheduleStreakReminder, triggerVictoryAlert };
}