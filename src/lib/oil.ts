import type { GearOilStatus, OilChangeRecord, StatusType } from '../types/oil';

export interface OdometerLogEntry {
  date: string | Date;
  odometer: number;
}

export interface CalculateDailyAverageResult {
  rataHarian: number | null;
  hasEnoughData: boolean;
  daysRange: number;
}

export interface OilCalculationParams {
  currentOdometer: number;
  lastChangeOdometer: number;
  lastChangeDate: string | Date;
  limitKm?: number; // default 4000
  limitMonths?: number; // default 2
  odometerLogs?: OdometerLogEntry[];
  today?: Date;
  isEstimate?: boolean;
}

export interface OilCalculationResult {
  kmTerpakai: number;
  sisaKm: number;
  isOverdue: boolean;
  overdueKm: number;
  sisaKmDisplay: string;
  persenSisa: number; // 0 to 100
  status: StatusType;
  statusLabel: string;
  tanggalWaktu: Date;
  tanggalGanti: Date;
  sisaHari: number;
  rataHarian: number | null;
  hasDailyAverage: boolean;
  hasDateEstimate: boolean;
  isEstimate: boolean;
}

/**
 * Validate new odometer input against existing current odometer.
 * Rule: New odometer cannot be less than previous odometer.
 */
export function validateNewOdometer(
  currentOdometer: number,
  newOdometer: number
): { valid: boolean; error?: string } {
  if (isNaN(newOdometer) || newOdometer < 0) {
    return { valid: false, error: 'Odometer harus berupa angka positif.' };
  }
  if (newOdometer < currentOdometer) {
    return {
      valid: false,
      error: `Odometer baru (${newOdometer.toLocaleString('id-ID')} km) tidak boleh lebih kecil dari odometer sebelumnya (${currentOdometer.toLocaleString('id-ID')} km).`,
    };
  }
  return { valid: true };
}

function parseDate(d: string | Date): Date {
  if (d instanceof Date) return d;
  if (!d) return new Date();
  const datePart = d.split('T')[0];
  const parts = datePart.split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    if (!isNaN(y) && !isNaN(m) && !isNaN(day)) {
      return new Date(y, m, day);
    }
  }
  return new Date(d);
}

/**
 * Calculate daily average (rata_harian) over a ~30 day window.
 * - rata_harian = (odometer terbaru − odometer tertua dalam jendela ~30 hari) / jumlah hari
 * - Digunakan saat user melakukan pembaruan odometer (minimal 2 titik data dan rentang minimal 1 hari).
 * - Jika data belum cukup, return hasEnoughData: false, rataHarian: null.
 */
export function calculateDailyAverage(
  logs: OdometerLogEntry[] = [],
  now: Date = new Date(),
  minDays: number = 1
): CalculateDailyAverageResult {
  if (!logs || logs.length < 2) {
    return { rataHarian: null, hasEnoughData: false, daysRange: 0 };
  }

  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Normalize and filter logs within last ~30 days (or fallback to latest if close)
  const normalizedLogs = logs
    .map((log) => ({
      date: parseDate(log.date),
      odometer: log.odometer,
    }))
    .filter((log) => !isNaN(log.date.getTime()) && !isNaN(log.odometer) && log.odometer >= 0)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  if (normalizedLogs.length < 2) {
    return { rataHarian: null, hasEnoughData: false, daysRange: 0 };
  }

  // Filter within 30 days
  const recentLogs = normalizedLogs.filter((log) => log.date >= thirtyDaysAgo);
  const effectiveLogs = recentLogs.length >= 2 ? recentLogs : normalizedLogs;

  const oldest = effectiveLogs[0];
  const newest = effectiveLogs[effectiveLogs.length - 1];

  const timeDiffMs = newest.date.getTime() - oldest.date.getTime();
  const daysRange = Math.max(0, Math.round(timeDiffMs / (1000 * 60 * 60 * 24)));

  // Must have at least minDays between updates (default 1 day)
  if (daysRange < minDays) {
    return { rataHarian: null, hasEnoughData: false, daysRange };
  }

  const kmDiff = newest.odometer - oldest.odometer;
  if (kmDiff <= 0) {
    return { rataHarian: null, hasEnoughData: false, daysRange };
  }

  const rataHarian = Math.round(kmDiff / daysRange);
  return {
    rataHarian: Math.max(1, rataHarian),
    hasEnoughData: true,
    daysRange,
  };
}

/**
 * Main Pure Calculation Function for Oil Status.
 * Adheres strictly to the specification in PRD Section 7 and the user prompt.
 */
export function calculateOilStatus(
  params: OilCalculationParams
): OilCalculationResult {
  const {
    currentOdometer,
    lastChangeOdometer,
    lastChangeDate: rawLastChangeDate,
    limitKm = 4000,
    limitMonths = 2,
    odometerLogs = [],
    today = new Date(),
    isEstimate = false,
  } = params;

  const lastChangeDate = parseDate(rawLastChangeDate);

  // 1. km_terpakai = odometer_sekarang - odometer_ganti_terakhir
  const kmTerpakai = Math.max(0, currentOdometer - lastChangeOdometer);

  // 2. sisa_km = batas_km - km_terpakai
  const sisaKm = limitKm - kmTerpakai;
  const isOverdue = sisaKm <= 0;
  const overdueKm = sisaKm < 0 ? Math.abs(sisaKm) : 0;

  // Sisa km display text
  const sisaKmDisplay =
    sisaKm < 0
      ? `lewat ${overdueKm.toLocaleString('id-ID')} km`
      : `${sisaKm.toLocaleString('id-ID')} km tersisa`;

  // 3. tanggal_waktu = tanggal_ganti_terakhir + batas_bulan
  const tanggalWaktu = new Date(lastChangeDate);
  tanggalWaktu.setMonth(tanggalWaktu.getMonth() + limitMonths);

  // Difference in days for time limit
  const timeDiffMs = tanggalWaktu.getTime() - today.getTime();
  const sisaHariWaktu = Math.round(timeDiffMs / (1000 * 60 * 60 * 24));
  const totalHariWaktu = Math.max(1, limitMonths * 30);

  // 4. persen_sisa = min(sisa_km / batas_km, sisa_hari_waktu / total_hari_waktu), dibatasi 0-100%
  const ratioKm = sisaKm / limitKm;
  const ratioTime = sisaHariWaktu / totalHariWaktu;
  const rawRatio = Math.min(ratioKm, ratioTime);
  const persenSisa = Math.max(0, Math.min(100, Math.round(rawRatio * 100)));

  // 5. Status:
  // Aman (> 30%), Mendekati (10-30%), Segera ganti (< 10% atau lewat batas)
  let status: StatusType = 'aman';
  let statusLabel = 'Aman';

  if (sisaKm <= 0 || sisaHariWaktu <= 0 || persenSisa < 10) {
    status = 'segera_ganti';
    statusLabel = 'Segera ganti';
  } else if (persenSisa <= 30) {
    status = 'mendekati';
    statusLabel = 'Mendekati';
  }

  // 6. Perkiraan tanggal
  // Berdasarkan pembaruan odometer harian oleh pengguna.
  const dailyAvg = calculateDailyAverage(odometerLogs, today, 1);
  let tanggalGanti = tanggalWaktu;
  let sisaHari = sisaHariWaktu;
  let hasDateEstimate = false;

  if (dailyAvg.hasEnoughData && dailyAvg.rataHarian && dailyAvg.rataHarian > 0 && sisaKm > 0) {
    const sisaHariKm = Math.round(sisaKm / dailyAvg.rataHarian);
    const tanggalKm = new Date(today);
    tanggalKm.setDate(today.getDate() + sisaHariKm);

    // tanggal_ganti = min(tanggal_km, tanggal_waktu)
    if (tanggalKm < tanggalWaktu) {
      tanggalGanti = tanggalKm;
      sisaHari = sisaHariKm;
    } else {
      tanggalGanti = tanggalWaktu;
      sisaHari = sisaHariWaktu;
    }
    hasDateEstimate = true;
  } else {
    // Insufficient daily logs or overdue: use time limit directly
    tanggalGanti = tanggalWaktu;
    sisaHari = sisaHariWaktu;
    hasDateEstimate = false;
  }

  return {
    kmTerpakai,
    sisaKm,
    isOverdue,
    overdueKm,
    sisaKmDisplay,
    persenSisa,
    status,
    statusLabel,
    tanggalWaktu,
    tanggalGanti,
    sisaHari,
    rataHarian: dailyAvg.rataHarian,
    hasDailyAverage: dailyAvg.hasEnoughData,
    hasDateEstimate,
    isEstimate,
  };
}

/**
 * Calculate Gear Oil (Oli Gardan) status based on last change with includesGearOil = true.
 * Default interval: 8.000 km (standard skutik recommendation ~ 2x engine oil cycle).
 */
export function calculateGearOilStatus(
  currentOdometer: number,
  oilChanges: OilChangeRecord[] = [],
  limitKm: number = 8000
): GearOilStatus {
  const sorted = [...oilChanges].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const lastGearOilRecord = sorted.find((r) => r.includesGearOil);

  if (!lastGearOilRecord) {
    const earliestOdo = sorted.length > 0 ? sorted[sorted.length - 1].odometer : 0;
    const kmTerpakai = Math.max(0, currentOdometer - earliestOdo);
    const sisaKm = limitKm - kmTerpakai;
    const isOverdue = sisaKm <= 0;
    const overdueKm = sisaKm < 0 ? Math.abs(sisaKm) : 0;
    const ratioKm = sisaKm / limitKm;
    const persenSisa = Math.max(0, Math.min(100, Math.round(ratioKm * 100)));

    let status: StatusType = 'aman';
    let statusLabel = 'Aman';
    if (sisaKm <= 0 || persenSisa < 10) {
      status = 'segera_ganti';
      statusLabel = 'Segera ganti';
    } else if (persenSisa <= 30) {
      status = 'mendekati';
      statusLabel = 'Mendekati';
    }

    return {
      hasRecord: false,
      lastOdometer: earliestOdo,
      lastDate: null,
      limitKm,
      kmTerpakai,
      sisaKm,
      persenSisa,
      status,
      statusLabel,
      isOverdue,
      overdueKm,
    };
  }

  const kmTerpakai = Math.max(0, currentOdometer - lastGearOilRecord.odometer);
  const sisaKm = limitKm - kmTerpakai;
  const isOverdue = sisaKm <= 0;
  const overdueKm = sisaKm < 0 ? Math.abs(sisaKm) : 0;
  const ratioKm = sisaKm / limitKm;
  const persenSisa = Math.max(0, Math.min(100, Math.round(ratioKm * 100)));

  let status: StatusType = 'aman';
  let statusLabel = 'Aman';
  if (sisaKm <= 0 || persenSisa < 10) {
    status = 'segera_ganti';
    statusLabel = 'Segera ganti';
  } else if (persenSisa <= 30) {
    status = 'mendekati';
    statusLabel = 'Mendekati';
  }

  return {
    hasRecord: true,
    lastOdometer: lastGearOilRecord.odometer,
    lastDate: lastGearOilRecord.date,
    limitKm,
    kmTerpakai,
    sisaKm,
    persenSisa,
    status,
    statusLabel,
    isOverdue,
    overdueKm,
  };
}

export const ODOMETER_REMINDER_INTERVAL_DAYS = 7;

export interface OdometerReminderSchedule {
  lastUpdateDate: Date | null;
  daysSinceLastUpdate: number | null;
  isStale: boolean;
  nextReminderDate: Date;
  followUpReminderDate: Date;
}

/**
 * Calculate the 1-week (7-day) odometer update reminder schedule based on the latest odometer log.
 * - Anchored to the newest odometer log date, so merely opening the app does not reset the 7-day countdown.
 * - Scheduled at 09:00 local time to avoid late-night notifications.
 * - If 7+ days have already passed since the last odometer update, schedules for the next 09:00 AM slot.
 * - Also computes a follow-up reminder 7 days after `nextReminderDate` in case the user doesn't open the app.
 */
export function getOdometerReminderSchedule(
  odometerLogs: OdometerLogEntry[] = [],
  now: Date = new Date(),
  intervalDays: number = ODOMETER_REMINDER_INTERVAL_DAYS
): OdometerReminderSchedule {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;

  const setNineAM = (d: Date): Date => {
    const target = new Date(d);
    target.setHours(9, 0, 0, 0);
    return target;
  };

  const getNextNineAM = (from: Date): Date => {
    const candidate = setNineAM(from);
    if (candidate.getTime() <= from.getTime()) {
      candidate.setDate(candidate.getDate() + 1);
    }
    return candidate;
  };

  const startOfLocalDay = (d: Date): number =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

  let lastUpdateDate: Date | null = null;
  for (const log of odometerLogs) {
    const parsed = parseDate(log.date);
    if (!isNaN(parsed.getTime())) {
      if (!lastUpdateDate || parsed.getTime() > lastUpdateDate.getTime()) {
        lastUpdateDate = parsed;
      }
    }
  }

  let daysSinceLastUpdate: number | null = null;
  let isStale = false;
  let nextReminderDate: Date;

  if (!lastUpdateDate) {
    const fallback = new Date(now);
    fallback.setDate(fallback.getDate() + intervalDays);
    nextReminderDate = setNineAM(fallback);
  } else {
    daysSinceLastUpdate = Math.max(
      0,
      Math.floor((startOfLocalDay(now) - startOfLocalDay(lastUpdateDate)) / MS_PER_DAY)
    );
    isStale = daysSinceLastUpdate >= intervalDays;

    const target = new Date(lastUpdateDate);
    target.setDate(target.getDate() + intervalDays);
    const targetNineAM = setNineAM(target);

    if (targetNineAM.getTime() > now.getTime()) {
      nextReminderDate = targetNineAM;
    } else {
      nextReminderDate = getNextNineAM(now);
    }
  }

  const followUp = new Date(nextReminderDate);
  followUp.setDate(followUp.getDate() + intervalDays);
  const followUpReminderDate = setNineAM(followUp);

  return {
    lastUpdateDate,
    daysSinceLastUpdate,
    isStale,
    nextReminderDate,
    followUpReminderDate,
  };
}

export interface OilWidgetSnapshot {
  motorName: string;
  status: StatusType;
  statusLabel: string;
  sisaKmDisplay: string;
  odometerDisplay: string;
  persenSisa: number;
  progress: number;
  footerNote: string;
  isStaleOdometer: boolean;
}

/**
 * Build serializable snapshot props for the Android Home Screen Widget.
 */
export function buildOilWidgetSnapshot(params: {
  motorName: string;
  currentOdometer: number;
  oilStatus: Pick<
    OilCalculationResult,
    'status' | 'statusLabel' | 'sisaKmDisplay' | 'persenSisa' | 'sisaHari' | 'isOverdue'
  >;
  odometerReminder: Pick<OdometerReminderSchedule, 'isStale' | 'daysSinceLastUpdate'>;
}): OilWidgetSnapshot {
  const { motorName, currentOdometer, oilStatus, odometerReminder } = params;
  const clampedPercent = Math.max(0, Math.min(100, Math.round(oilStatus.persenSisa)));
  const cleanName = motorName.trim() || 'Motor Saya';
  const odometerDisplay = `${Math.max(0, Math.round(currentOdometer)).toLocaleString('id-ID')} km`;

  let footerNote: string;
  if (odometerReminder.isStale && odometerReminder.daysSinceLastUpdate !== null) {
    footerNote = `Belum update odo ${odometerReminder.daysSinceLastUpdate} hari`;
  } else if (oilStatus.isOverdue) {
    footerNote = 'Segera ganti oli';
  } else if (oilStatus.sisaHari > 0) {
    footerNote = `Est. ${oilStatus.sisaHari} hari lagi`;
  } else {
    footerNote = 'Jadwal ganti oli tiba';
  }

  return {
    motorName: cleanName,
    status: oilStatus.status,
    statusLabel: oilStatus.statusLabel,
    sisaKmDisplay: oilStatus.sisaKmDisplay,
    odometerDisplay,
    persenSisa: clampedPercent,
    progress: clampedPercent / 100,
    footerNote,
    isStaleOdometer: odometerReminder.isStale,
  };
}



