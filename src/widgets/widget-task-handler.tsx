'use no memo';
import React from 'react';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import {
  buildOilWidgetSnapshot,
  calculateOilStatus,
  getOdometerReminderSchedule,
  OilWidgetSnapshot,
} from '@/lib/oil';
import { initDatabase } from '@/services/db';
import { OilStatusWidget } from '@/widgets/oil-status-widget';

async function loadLatestWidgetSnapshot(): Promise<Partial<OilWidgetSnapshot>> {
  try {
    const data = await initDatabase();
    if (!data.settings.onboarded) {
      return {
        motorName: data.motorcycle.name || 'Olikit',
        status: 'aman',
        statusLabel: 'Siap',
        sisaKmDisplay: 'Buka Olikit untuk mulai',
        odometerDisplay: '0 km',
        persenSisa: 100,
        progress: 1,
        footerNote: 'Ketuk untuk atur motor',
        isStaleOdometer: false,
      };
    }

    const sortedChanges = [...data.oilChanges].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const lastChange = sortedChanges[0];
    const lastChangeOdometer = lastChange
      ? lastChange.odometer
      : data.motorcycle.currentOdometer;
    const lastChangeDate = lastChange ? lastChange.date : new Date();
    const isEstimate = lastChange ? lastChange.isEstimate : false;

    const oilStatus = calculateOilStatus({
      currentOdometer: data.motorcycle.currentOdometer,
      lastChangeOdometer,
      lastChangeDate,
      limitKm: data.settings.limitKm,
      limitMonths: data.settings.limitMonths,
      odometerLogs: data.odometerLogs,
      today: new Date(),
      isEstimate,
    });

    const odometerReminder = getOdometerReminderSchedule(data.odometerLogs);

    return buildOilWidgetSnapshot({
      motorName: data.motorcycle.name,
      currentOdometer: data.motorcycle.currentOdometer,
      oilStatus,
      odometerReminder,
    });
  } catch (error) {
    console.warn('[widget] Failed to load SQLite data for widget:', error);
    return {};
  }
}

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      const snapshot = await loadLatestWidgetSnapshot();
      props.renderWidget(<OilStatusWidget {...snapshot} />);
      break;
    }

    case 'WIDGET_DELETED':
    case 'WIDGET_CLICK':
    default:
      break;
  }
}
