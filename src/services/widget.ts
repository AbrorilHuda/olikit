import React from 'react';
import { Platform } from 'react-native';

import {
  buildOilWidgetSnapshot,
  OdometerReminderSchedule,
  OilCalculationResult,
} from '@/lib/oil';

/**
 * Push the latest oil & odometer status to the Android Home Screen Widget.
 * Safely no-ops on non-Android platforms or clients without react-native-android-widget (e.g. Expo Go).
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
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { requestWidgetUpdate } = require('react-native-android-widget');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { OilStatusWidget } = require('@/widgets/oil-status-widget');

    if (!requestWidgetUpdate || !OilStatusWidget) {
      return;
    }

    const snapshot = buildOilWidgetSnapshot(params);
    requestWidgetUpdate({
      widgetName: 'OilStatusWidget',
      renderWidget: () => React.createElement(OilStatusWidget, snapshot),
      widgetNotFound: () => {
        // No widget placed on home screen yet; safe to ignore
      },
    });
  } catch (error) {
    console.warn('[widget] Unable to update Android home screen widget:', error);
  }
}
