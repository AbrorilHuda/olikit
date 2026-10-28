import { Share } from 'react-native';

import { Motorcycle, OdometerLog, OilChangeRecord, Settings } from '@/types/oil';

/**
 * Generate CSV formatted string from oil change records.
 * Can be opened in Excel, Google Sheets, or Numbers.
 */
export function exportOilChangesToCsv(
  records: OilChangeRecord[],
  motorcycleName: string = 'Motor'
): string {
  const headers = [
    'Tanggal',
    'Odometer (km)',
    'Selisih (km)',
    'Merek Oli',
    'Biaya (Rp)',
    'Bengkel',
    'Oli Gardan',
    'Perkiraan',
  ];

  const rows = records.map((r) => [
    r.date,
    r.odometer.toString(),
    r.kmDelta !== undefined && r.kmDelta > 0 ? r.kmDelta.toString() : '0',
    `"${(r.oilBrand || '').replace(/"/g, '""')}"`,
    r.price.toString(),
    `"${(r.workshop || '').replace(/"/g, '""')}"`,
    r.includesGearOil ? 'Ya' : 'Tidak',
    r.isEstimate ? 'Ya' : 'Tidak',
  ]);

  const csvContent = [
    `# Riwayat Perawatan Oli - ${motorcycleName}`,
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  return csvContent;
}

/**
 * Generate a complete JSON backup of all user data.
 */
export function exportFullBackupJson(data: {
  motorcycle: Motorcycle;
  oilChanges: OilChangeRecord[];
  odometerLogs: OdometerLog[];
  settings: Settings;
}): string {
  const payload = {
    app: 'Olikit',
    version: '1.10.0',
    exportedAt: new Date().toISOString(),
    data,
  };

  return JSON.stringify(payload, null, 2);
}

/**
 * Share text data (CSV or JSON) via native system share sheet.
 */
export async function shareExportData(
  title: string,
  content: string
): Promise<boolean> {
  try {
    const result = await Share.share({
      title,
      message: content,
    });
    return result.action === Share.sharedAction;
  } catch (error) {
    console.warn('Share error:', error);
    return false;
  }
}
