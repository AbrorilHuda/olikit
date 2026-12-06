import { Platform } from 'react-native';

import {
  buildOilWidgetSnapshot,
  OdometerReminderSchedule,
  OilCalculationResult,
} from '@/lib/oil';

/**
 * Push the latest oil & odometer status to the Android Home Screen Widget.
 * Safely no-ops on non-Android platforms or clients without expo-widgets native module (e.g. Expo Go).
 */
export function syncOilStatusWidget(params: {
  motorName: string;
  currentOdometer: number;
  oilStatus: OilCalculationResult;
  odometerReminder: OdometerReminderSchedule;
}): void {
  if (Platform.OS !== 'android') {
    return;
  }

  try {
    // Lazy require so platforms/clients lacking native expo-widgets don't crash on import
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const OilStatusWidget = require('@/widgets/oil-status-widget').default;
    if (!OilStatusWidget?.updateSnapshot) {
      return;
    }

    const snapshot = buildOilWidgetSnapshot(params);
    OilStatusWidget.updateSnapshot(snapshot);
  } catch (error) {
    console.warn('[widget] Unable to update Android home screen widget:', error);
  }
}
