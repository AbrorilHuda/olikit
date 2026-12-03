/* eslint-disable @typescript-eslint/no-require-imports */
import type {
  addNotificationResponseReceivedListener as AddNotificationResponseReceivedListenerType,
  AndroidImportance as AndroidImportanceType,
  cancelAllScheduledNotificationsAsync as CancelAllScheduledNotificationsAsyncType,
  clearLastNotificationResponse as ClearLastNotificationResponseType,
  getLastNotificationResponse as GetLastNotificationResponseType,
  getPermissionsAsync as GetPermissionsAsyncType,
  NotificationResponse,
  requestPermissionsAsync as RequestPermissionsAsyncType,
  SchedulableTriggerInputTypes as SchedulableTriggerInputTypesType,
  scheduleNotificationAsync as ScheduleNotificationAsyncType,
  setNotificationChannelAsync as SetNotificationChannelAsyncType,
  setNotificationHandler as SetNotificationHandlerType,
} from 'expo-notifications';
import { Platform } from 'react-native';

import {
  getOdometerReminderSchedule,
  ODOMETER_REMINDER_INTERVAL_DAYS,
} from '@/lib/oil';
import { CalculatedOilStatus, OdometerLog, Settings } from '@/types/oil';

const ANDROID_CHANNEL_ID = 'olikit-reminders';

interface SafeNotificationModules {
  setNotificationHandler?: typeof SetNotificationHandlerType;
  scheduleNotificationAsync?: typeof ScheduleNotificationAsyncType;
  cancelAllScheduledNotificationsAsync?: typeof CancelAllScheduledNotificationsAsyncType;
  getPermissionsAsync?: typeof GetPermissionsAsyncType;
  requestPermissionsAsync?: typeof RequestPermissionsAsyncType;
  SchedulableTriggerInputTypes?: typeof SchedulableTriggerInputTypesType;
  setNotificationChannelAsync?: typeof SetNotificationChannelAsyncType;
  AndroidImportance?: typeof AndroidImportanceType;
  addNotificationResponseReceivedListener?: typeof AddNotificationResponseReceivedListenerType;
  getLastNotificationResponse?: typeof GetLastNotificationResponseType;
  clearLastNotificationResponse?: typeof ClearLastNotificationResponseType;
}

let notif: SafeNotificationModules = {};

// Safely initialize native local notifications submodules.
// Avoids importing main 'expo-notifications' barrel, which requires 'ExpoTopicSubscriptionModule'
// (a remote push module not available in Expo Go on Android).
try {
  const handler = require('expo-notifications/build/NotificationsHandler');
  const scheduler = require('expo-notifications/build/scheduleNotificationAsync');
  const canceler = require('expo-notifications/build/cancelAllScheduledNotificationsAsync');
  const permissions = require('expo-notifications/build/NotificationPermissions');
  const types = require('expo-notifications/build/Notifications.types');

  notif = {
    setNotificationHandler: handler.setNotificationHandler,
    scheduleNotificationAsync: scheduler.scheduleNotificationAsync,
    cancelAllScheduledNotificationsAsync: canceler.cancelAllScheduledNotificationsAsync,
    getPermissionsAsync: permissions.getPermissionsAsync,
    requestPermissionsAsync: permissions.requestPermissionsAsync,
    SchedulableTriggerInputTypes: types.SchedulableTriggerInputTypes,
  };

  try {
    const channel = require('expo-notifications/build/setNotificationChannelAsync');
    const channelTypes = require('expo-notifications/build/NotificationChannelManager.types');
    notif.setNotificationChannelAsync = channel.setNotificationChannelAsync;
    notif.AndroidImportance = channelTypes.AndroidImportance;
  } catch {
    // Channel API not available on non-Android or unsupported clients
  }

  try {
    const emitter = require('expo-notifications/build/NotificationsEmitter');
    notif.addNotificationResponseReceivedListener =
      emitter.addNotificationResponseReceivedListener;
    notif.getLastNotificationResponse = emitter.getLastNotificationResponse;
    notif.clearLastNotificationResponse = emitter.clearLastNotificationResponse;
  } catch {
    // Emitter not available in this client
  }

  if (notif.setNotificationHandler) {
    notif.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  }
} catch (error) {
  // Gracefully degrade when running in environments lacking native notification modules (e.g. Expo Go)
  console.warn(
    '[notifications] Local notification modules not fully available in this client. App will continue running normally.',
    error
  );
}

/**
 * Ensure Android notification channel exists for reliable delivery on Android 8+.
 */
async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android' || !notif.setNotificationChannelAsync) {
    return;
  }
  try {
    await notif.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Pengingat Olikit',
      description: 'Pengingat ganti oli dan pembaruan odometer mingguan',
      importance: notif.AndroidImportance?.HIGH ?? 6,
      enableVibrate: true,
      showBadge: false,
    });
  } catch (error) {
    console.warn('[notifications] Failed to configure Android channel:', error);
  }
}

/**
 * Cancel all currently scheduled notifications.
 */
export async function cancelAllScheduledNotifications(): Promise<void> {
  if (!notif.cancelAllScheduledNotificationsAsync) {
    return;
  }
  try {
    await notif.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.warn('[notifications] Failed to cancel scheduled notifications:', error);
  }
}

/**
 * Request notification permissions from user on mobile.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!notif.requestPermissionsAsync || !notif.getPermissionsAsync) {
    return false;
  }
  try {
    await ensureAndroidNotificationChannel();
    const { status: existingStatus } = await notif.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await notif.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  } catch {
    return false;
  }
}

/**
 * Check if notifications are granted.
 */
export async function hasNotificationPermission(): Promise<boolean> {
  if (!notif.getPermissionsAsync) {
    return false;
  }
  try {
    const { status } = await notif.getPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

/**
 * Send an immediate test notification to verify push / local notification functionality.
 */
export async function sendTestNotification(
  vehicleName: string = 'Motor'
): Promise<{ success: boolean; message?: string }> {
  try {
    const granted = await requestNotificationPermission();
    if (!granted) {
      return {
        success: false,
        message:
          'Izin notifikasi belum diaktifkan. Mohon izinkan notifikasi pada pengaturan perangkat Anda.',
      };
    }

    if (!notif.scheduleNotificationAsync) {
      return {
        success: false,
        message: 'Modul notifikasi tidak tersedia di platform/perangkat ini.',
      };
    }

    const vehicleLabel = vehicleName.trim() || 'Motor';

    await notif.scheduleNotificationAsync({
      content: {
        title: `Tes Pengingat Oli: ${vehicleLabel}`,
        body: 'Notifikasi Olikit berfungsi dengan normal! Anda akan diingatkan saat oli mendekati batas ganti atau jika 1 minggu belum memperbarui odometer.',
        data: { type: 'test' },
      },
      trigger:
        Platform.OS === 'android'
          ? { channelId: ANDROID_CHANNEL_ID }
          : null,
    });

    return {
      success: true,
      message: 'Notifikasi tes berhasil dikirim!',
    };
  } catch (error) {
    console.warn('Failed to send test notification:', error);
    return {
      success: false,
      message: (error as Error)?.message || 'Gagal mengirim notifikasi tes.',
    };
  }
}

/**
 * Subscribe to notification taps targeting odometer update reminders.
 * Returns an unsubscribe cleanup function.
 */
export function subscribeToOdometerReminderTap(
  onOdometerReminderTap: () => void
): () => void {
  const isOdometerReminderResponse = (response: NotificationResponse | null) => {
    const data = response?.notification?.request?.content?.data as
      | { type?: string; action?: string }
      | undefined;
    return (
      data?.action === 'update_odometer' ||
      data?.type === 'odo_reminder' ||
      data?.type === 'odo_reminder_followup'
    );
  };

  try {
    if (notif.getLastNotificationResponse) {
      const lastResponse = notif.getLastNotificationResponse();
      if (isOdometerReminderResponse(lastResponse)) {
        notif.clearLastNotificationResponse?.();
        onOdometerReminderTap();
      }
    }
  } catch {
    // Ignore if unavailable
  }

  if (!notif.addNotificationResponseReceivedListener) {
    return () => {};
  }

  try {
    const subscription = notif.addNotificationResponseReceivedListener(
      (response) => {
        if (isOdometerReminderResponse(response)) {
          onOdometerReminderTap();
        }
      }
    );
    return () => {
      subscription.remove();
    };
  } catch {
    return () => {};
  }
}

/**
 * Reschedule all oil & odometer notifications based on current data.
 * Rules:
 * 1. Mendekati batas km (saat perkiraan sisa <= 300 km)
 * 2. Mendekati batas waktu (7 hari sebelum tanggal_waktu)
 * 3. Sudah lewat batas
 * 4. Pengingat perbarui odometer jika 1 minggu (7 hari) tidak menambah odometer terbaru
 *    (+ pengingat susulan 7 hari kemudian jika aplikasi belum dibuka)
 * Aturan waktu: Dijadwalkan pukul 09:00 pagi (tidak larut malam).
 */
export async function rescheduleNotifications(
  oilStatus: CalculatedOilStatus,
  settings: Settings,
  vehicleName: string = 'Motor',
  odometerLogs: OdometerLog[] = []
): Promise<void> {
  if (!settings.notificationsEnabled) {
    await cancelAllScheduledNotifications();
    return;
  }

  if (!notif.scheduleNotificationAsync) {
    return;
  }

  try {
    await ensureAndroidNotificationChannel();

    // Cancel previous scheduled notifications to avoid duplicates
    if (notif.cancelAllScheduledNotificationsAsync) {
      await notif.cancelAllScheduledNotificationsAsync();
    }

    const now = new Date();
    const dateTriggerType =
      notif.SchedulableTriggerInputTypes?.DATE ?? ('date' as any);
    const vehicleLabel = vehicleName.trim() || 'Motor';

    const buildDateTrigger = (date: Date) => ({
      type: dateTriggerType,
      date,
      ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
    });

    // Helper to get trigger date set to 09:00 AM
    const setNineAM = (d: Date): Date => {
      const target = new Date(d);
      target.setHours(9, 0, 0, 0);
      return target;
    };

    // 1. Notification: Sudah lewat batas
    if (oilStatus.isOverdue) {
      const overdueDate = new Date();
      if (overdueDate.getHours() >= 9) {
        overdueDate.setDate(overdueDate.getDate() + 1);
      }
      const triggerDate = setNineAM(overdueDate);

      await notif.scheduleNotificationAsync({
        content: {
          title: `Oli Mesin ${vehicleLabel}`,
          body: 'Oli sudah melewati batas ganti. Segera lakukan penggantian oli mesin.',
          data: { type: 'overdue' },
        },
        trigger: buildDateTrigger(triggerDate),
      });
    }

    // 2. Notification: Mendekati batas km (sisa <= 300 km)
    if (!oilStatus.isOverdue && oilStatus.sisaKm <= 300 && oilStatus.sisaKm > 0) {
      const targetDate = new Date();
      if (targetDate.getHours() >= 9) {
        targetDate.setDate(targetDate.getDate() + 1);
      }
      await notif.scheduleNotificationAsync({
        content: {
          title: `Oli Mesin ${vehicleLabel}`,
          body: `Oli tinggal sekitar ${oilStatus.sisaKm} km lagi. Siapkan penggantian dalam waktu dekat.`,
          data: { type: 'km_warning' },
        },
        trigger: buildDateTrigger(setNineAM(targetDate)),
      });
    }

    // 3. Notification: Mendekati batas waktu (7 hari sebelum tanggal_waktu)
    if (!oilStatus.isOverdue) {
      const warningTimeDate = new Date(oilStatus.tanggalGanti);
      warningTimeDate.setDate(warningTimeDate.getDate() - 7);

      if (warningTimeDate > now) {
        await notif.scheduleNotificationAsync({
          content: {
            title: `Oli Mesin ${vehicleLabel}`,
            body: 'Oli sebaiknya diganti minggu depan sesuai jadwal.',
            data: { type: 'time_warning' },
          },
          trigger: buildDateTrigger(setNineAM(warningTimeDate)),
        });
      }
    }

    // 4. Notification: Pengingat perbarui odometer jika 1 minggu (7 hari) tidak menambah odometer terbaru
    const odoSchedule = getOdometerReminderSchedule(
      odometerLogs,
      now,
      ODOMETER_REMINDER_INTERVAL_DAYS
    );

    const odoBody =
      odoSchedule.isStale && odoSchedule.daysSinceLastUpdate !== null
        ? `Sudah ${odoSchedule.daysSinceLastUpdate} hari belum menambah odometer terbaru. Yuk perbarui agar jadwal ganti oli tetap akurat.`
        : 'Sudah 1 minggu sejak pembaruan odometer terakhir. Yuk catat odometer terbaru agar estimasi ganti oli tetap akurat.';

    await notif.scheduleNotificationAsync({
      content: {
        title: `Waktunya Update Odometer ${vehicleLabel}`,
        body: odoBody,
        data: { type: 'odo_reminder', action: 'update_odometer' },
      },
      trigger: buildDateTrigger(odoSchedule.nextReminderDate),
    });

    // 5. Follow-up reminder 7 days later in case the user misses the first notification
    await notif.scheduleNotificationAsync({
      content: {
        title: `Belum Update Odometer ${vehicleLabel}?`,
        body: 'Odometer belum diperbarui lebih dari seminggu. Catat sekarang supaya pengingat ganti oli tidak meleset.',
        data: { type: 'odo_reminder_followup', action: 'update_odometer' },
      },
      trigger: buildDateTrigger(odoSchedule.followUpReminderDate),
    });
  } catch (error) {
    console.warn('Failed to schedule notifications:', error);
  }
}
