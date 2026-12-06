import assert from 'node:assert/strict';
import test, { describe } from 'node:test';

import { getMotorcycleSpecs } from '../src/constants/motorcycles.ts';
import {
  buildOilWidgetSnapshot,
  calculateDailyAverage,
  calculateGearOilStatus,
  calculateOilStatus,
  getOdometerReminderSchedule,
  validateNewOdometer,
} from '../src/lib/oil.ts';

describe('Unit Tests: Logika Perhitungan Oli Vario 150 (src/lib/oil.ts)', () => {
  // 1. Kasus Normal
  test('1. Kasus Normal: km aman, waktu aman, perkiraan tanggal aktif', () => {
    const today = new Date('2026-10-16T00:00:00Z');
    const lastChangeDate = new Date('2026-09-15T00:00:00Z'); // 31 hari lalu

    const logs = [
      { date: '2026-09-15T00:00:00Z', odometer: 40000 },
      { date: '2026-09-25T00:00:00Z', odometer: 40280 },
      { date: '2026-10-05T00:00:00Z', odometer: 40560 },
      { date: '2026-10-16T00:00:00Z', odometer: 40580 },
    ];

    const res = calculateOilStatus({
      currentOdometer: 40580,
      lastChangeOdometer: 40000,
      lastChangeDate,
      limitKm: 4000,
      limitMonths: 2,
      odometerLogs: logs,
      today,
    });

    assert.equal(res.kmTerpakai, 580);
    assert.equal(res.sisaKm, 3420);
    assert.equal(res.isOverdue, false);
    assert.equal(res.overdueKm, 0);
    assert.equal(res.status, 'aman');
    assert.equal(res.statusLabel, 'Aman');
    assert.match(res.sisaKmDisplay, /3\.420 km tersisa/);
    assert.equal(res.hasDailyAverage, true);
    assert.ok(res.rataHarian && res.rataHarian > 0);
    assert.equal(res.hasDateEstimate, true);
  });

  // 2. Kasus Lewat Batas (Overdue)
  test('2. Kasus Lewat Batas: km melewati batas (misal lewat 110 km)', () => {
    const today = new Date('2026-10-16T00:00:00Z');
    const lastChangeDate = new Date('2026-08-01T00:00:00Z');

    const res = calculateOilStatus({
      currentOdometer: 44110,
      lastChangeOdometer: 40000,
      lastChangeDate,
      limitKm: 4000, // batas 4000, terpakai 4110 -> lewat 110 km
      limitMonths: 2,
      today,
    });

    assert.equal(res.kmTerpakai, 4110);
    assert.equal(res.sisaKm, -110);
    assert.equal(res.isOverdue, true);
    assert.equal(res.overdueKm, 110);
    assert.equal(res.status, 'segera_ganti');
    assert.equal(res.statusLabel, 'Segera ganti');
    assert.equal(res.sisaKmDisplay, 'lewat 110 km');
  });

  // 3. Kasus Data Kurang
  test('3. Kasus Data Kurang: log kurang dari 2 titik atau rentang hari 0', () => {
    const today = new Date('2026-10-16T00:00:00Z');
    const lastChangeDate = new Date('2026-10-10T00:00:00Z');

    // Hanya 1 log
    const singleLog = [{ date: '2026-10-15T00:00:00Z', odometer: 42000 }];
    const avgSingle = calculateDailyAverage(singleLog, today);
    assert.equal(avgSingle.hasEnoughData, false);
    assert.equal(avgSingle.rataHarian, null);

    // 2 log tapi pada hari yang sama (rentang 0 hari)
    const sameDayLogs = [
      { date: '2026-10-15T00:00:00Z', odometer: 42000 },
      { date: '2026-10-15T08:00:00Z', odometer: 42050 },
    ];
    const avgSame = calculateDailyAverage(sameDayLogs, today);
    assert.equal(avgSame.hasEnoughData, false);
    assert.equal(avgSame.rataHarian, null);

    // Di status oli dengan hanya 1 log: harus menampilkan sisa km saja dan pakai batas waktu untuk tanggal
    const statusRes = calculateOilStatus({
      currentOdometer: 42050,
      lastChangeOdometer: 41000,
      lastChangeDate,
      limitKm: 4000,
      limitMonths: 2,
      odometerLogs: singleLog,
      today,
    });

    assert.equal(statusRes.sisaKm, 2950);
    assert.equal(statusRes.hasDailyAverage, false);
    assert.equal(statusRes.rataHarian, null);
    assert.equal(statusRes.hasDateEstimate, false);
    // Tanggal ganti harus sama persis dengan batas waktu (2 bulan dari lastChangeDate)
    assert.equal(
      statusRes.tanggalGanti.getTime(),
      statusRes.tanggalWaktu.getTime()
    );
  });

  // 4. Kasus Odometer Turun
  test('4. Kasus Odometer Turun: tolak input lebih kecil dari sebelumnya', () => {
    const currentOdo = 42580;

    // Nilai lebih kecil -> ditolak
    const invalidRes = validateNewOdometer(currentOdo, 42000);
    assert.equal(invalidRes.valid, false);
    assert.ok(invalidRes.error && invalidRes.error.length > 0);

    // Nilai sama -> diterima
    const sameRes = validateNewOdometer(currentOdo, 42580);
    assert.equal(sameRes.valid, true);

    // Nilai lebih besar -> diterima
    const validRes = validateNewOdometer(currentOdo, 42650);
    assert.equal(validRes.valid, true);
  });

  // 5. Kasus Ganti Lebih Awal
  test('5. Kasus Ganti Lebih Awal: siklus baru dihitung penuh dari titik ganti tersebut', () => {
    const today = new Date('2026-10-16T00:00:00Z');

    // Servis sebelumnya di 38.000. Pengguna ganti lebih awal di 40.500 (baru 2.500 km dari batas 4.000).
    const newServiceOdometer = 40500;
    const currentOdometer = 40650; // 150 km setelah ganti oli

    const res = calculateOilStatus({
      currentOdometer,
      lastChangeOdometer: newServiceOdometer,
      lastChangeDate: '2026-10-10T00:00:00Z',
      limitKm: 4000,
      limitMonths: 2,
      today,
    });

    assert.equal(res.kmTerpakai, 150);
    assert.equal(res.sisaKm, 3850);
    assert.equal(res.status, 'aman');
    assert.equal(res.isOverdue, false);
    assert.equal(res.persenSisa > 90, true);
  });

  // 6. Kasus Skenario Pengguna: Batas 2500 km, 2 bulan, sisa 2356 km
  test('6. Kasus Skenario Pengguna: interval 2500 km, 2 bulan, estimasi akurat berdasarkan update odometer', () => {
    const today = new Date('2026-10-17T00:00:00Z');
    const lastChangeDate = new Date('2026-10-15T00:00:00Z');

    // Pengguna ganti oli tgl 15 di odo 40.000, lalu update odo tgl 17 di 40.144 (jalan 144 km dlm 2 hari -> 72 km/hari)
    const logs = [
      { date: '2026-10-15T00:00:00Z', odometer: 40000 },
      { date: '2026-10-17T00:00:00Z', odometer: 40144 },
    ];

    const res = calculateOilStatus({
      currentOdometer: 40144,
      lastChangeOdometer: 40000,
      lastChangeDate,
      limitKm: 2500,
      limitMonths: 2,
      odometerLogs: logs,
      today,
    });

    assert.equal(res.kmTerpakai, 144);
    assert.equal(res.sisaKm, 2356);
    assert.equal(res.status, 'aman');
    assert.equal(res.rataHarian, 72);
    assert.equal(res.hasDateEstimate, true);
    // Sisa hari = 2356 / 72 = 33 hari (bukan 2 hari!)
    assert.equal(res.sisaHari, 33);
    // Tanggal ganti adalah sekitar 33 hari ke depan (~19 November 2026), bukan 19 Oktober!
    assert.equal(res.tanggalGanti.getMonth(), 10); // November (0-indexed: 10)
  });

  // 7. Kasus Status Oli Gardan (Gear Oil)
  test('7. Kasus Oli Gardan: perhitungan sisa km dan status batas 8000 km', () => {
    const mockRecords = [
      {
        id: 'oil-1',
        date: '2026-10-01',
        odometer: 42000,
        oilBrand: 'AHM MPX2',
        price: 65000,
        workshop: 'AHASS',
        includesGearOil: true,
        isEstimate: false,
      },
      {
        id: 'oil-2',
        date: '2026-08-01',
        odometer: 38000,
        oilBrand: 'AHM MPX2',
        price: 65000,
        workshop: 'AHASS',
        includesGearOil: false,
        isEstimate: false,
      },
    ];

    // Odo sekarang 44.000, terakhir ganti gardan di 42.000 -> terpakai 2.000 km, sisa 6.000 km (Aman)
    const resAman = calculateGearOilStatus(44000, mockRecords, 8000);
    assert.equal(resAman.hasRecord, true);
    assert.equal(resAman.kmTerpakai, 2000);
    assert.equal(resAman.sisaKm, 6000);
    assert.equal(resAman.status, 'aman');
    assert.equal(resAman.isOverdue, false);

    // Odo sekarang 50.500, terakhir di 42.000 -> terpakai 8.500 km -> lewat 500 km (Segera ganti)
    const resLewat = calculateGearOilStatus(50500, mockRecords, 8000);
    assert.equal(resLewat.kmTerpakai, 8500);
    assert.equal(resLewat.sisaKm, -500);
    assert.equal(resLewat.isOverdue, true);
    assert.equal(resLewat.overdueKm, 500);
    assert.equal(resLewat.status, 'segera_ganti');
  });

  // 8. Kasus Database Spesifikasi Motor & Rekomendasi Oli
  test('8. Kasus Spesifikasi Motor: pencocokan cerdas kapasitas dan oli yang tepat', () => {
    // Vario 150
    const vario = getMotorcycleSpecs('Honda Vario 150');
    assert.equal(vario.brand, 'Honda');
    assert.equal(vario.engineOilCapacity, '0.8 L');
    assert.equal(vario.engineOilViscosity, 'SAE 10W-30');
    assert.ok(vario.recommendedOils.includes('AHM MPX2'));

    // Yamaha NMAX
    const nmax = getMotorcycleSpecs('Yamaha NMAX 155');
    assert.equal(nmax.brand, 'Yamaha');
    assert.equal(nmax.engineOilCapacity, '0.9 L');
    assert.equal(nmax.engineOilViscosity, 'SAE 10W-40');
    assert.ok(nmax.recommendedOils.includes('Yamalube Super Matic'));

    // Fuzzy input: "nmax" saja
    const nmaxFuzzy = getMotorcycleSpecs('nmax');
    assert.equal(nmaxFuzzy.name, 'Yamaha NMAX 155');

    // BeAT
    const beat = getMotorcycleSpecs('BeAT Street');
    assert.equal(beat.engineOilCapacity, '0.65 L');

    // Fallback motor kustom
    const custom = getMotorcycleSpecs('Motor Rakitan');
    assert.ok(custom.engineOilCapacity);
    assert.ok(custom.recommendedOils.length > 0);
  });

  // 9. Kasus Pengingat Odometer Mingguan (7 hari tanpa update odometer)
  test('9. Kasus Pengingat Odometer: dijadwalkan 7 hari dari update terakhir pada pukul 09:00', () => {
    // Hari ini 3 Des 2026 jam 10:00, terakhir update 1 Des 2026 (2 hari lalu)
    const now = new Date(2026, 11, 3, 10, 0, 0);
    const logs = [
      { date: '2026-11-15', odometer: 40000 },
      { date: '2026-12-01', odometer: 40300 },
      { date: '2026-11-20', odometer: 40120 }, // out-of-order log
    ];

    const schedule = getOdometerReminderSchedule(logs, now);
    assert.equal(schedule.isStale, false);
    assert.equal(schedule.daysSinceLastUpdate, 2);
    // Harus 7 hari setelah 1 Des -> 8 Des 2026 pukul 09:00
    assert.equal(schedule.nextReminderDate.getFullYear(), 2026);
    assert.equal(schedule.nextReminderDate.getMonth(), 11);
    assert.equal(schedule.nextReminderDate.getDate(), 8);
    assert.equal(schedule.nextReminderDate.getHours(), 9);
    // Follow-up 7 hari setelahnya -> 15 Des 2026 pukul 09:00
    assert.equal(schedule.followUpReminderDate.getDate(), 15);
    assert.equal(schedule.followUpReminderDate.getHours(), 9);
  });

  test('10. Kasus Pengingat Odometer Terlambat (>= 7 hari belum update)', () => {
    // Terakhir update 24 Nov 2026, sekarang 3 Des 2026 (9 hari lalu)
    const logs = [{ date: '2026-11-24', odometer: 40000 }];

    // Jika dicek pukul 14:00 (sudah lewat 09:00) -> jadwalkan besok 4 Des pukul 09:00
    const afternoonNow = new Date(2026, 11, 3, 14, 0, 0);
    const afternoonSchedule = getOdometerReminderSchedule(logs, afternoonNow);
    assert.equal(afternoonSchedule.isStale, true);
    assert.equal(afternoonSchedule.daysSinceLastUpdate, 9);
    assert.equal(afternoonSchedule.nextReminderDate.getDate(), 4);
    assert.equal(afternoonSchedule.nextReminderDate.getHours(), 9);

    // Jika dicek pukul 07:30 (belum jam 09:00) -> jadwalkan hari ini 3 Des pukul 09:00
    const morningNow = new Date(2026, 11, 3, 7, 30, 0);
    const morningSchedule = getOdometerReminderSchedule(logs, morningNow);
    assert.equal(morningSchedule.isStale, true);
    assert.equal(morningSchedule.nextReminderDate.getDate(), 3);
    assert.equal(morningSchedule.nextReminderDate.getHours(), 9);

    // Log kosong -> fallback 7 hari dari hari ini
    const emptySchedule = getOdometerReminderSchedule([], afternoonNow);
    assert.equal(emptySchedule.lastUpdateDate, null);
    assert.equal(emptySchedule.isStale, false);
    assert.equal(emptySchedule.nextReminderDate.getDate(), 10);
    assert.equal(emptySchedule.nextReminderDate.getHours(), 9);
  });

  // 11. Kasus Snapshot Widget Android
  test('11. Kasus Widget Android: format snapshot normal & saat odometer belum diperbarui >= 7 hari', () => {
    const normalSnapshot = buildOilWidgetSnapshot({
      motorName: 'Honda Vario 150',
      currentOdometer: 40580,
      oilStatus: {
        status: 'aman',
        statusLabel: 'Aman',
        sisaKmDisplay: '3.420 km tersisa',
        persenSisa: 86,
        sisaHari: 30,
        isOverdue: false,
      },
      odometerReminder: {
        isStale: false,
        daysSinceLastUpdate: 2,
      },
    });

    assert.equal(normalSnapshot.motorName, 'Honda Vario 150');
    assert.equal(normalSnapshot.status, 'aman');
    assert.equal(normalSnapshot.persenSisa, 86);
    assert.equal(normalSnapshot.progress, 0.86);
    assert.match(normalSnapshot.odometerDisplay, /40\.580 km/);
    assert.equal(normalSnapshot.footerNote, 'Est. 30 hari lagi');
    assert.equal(normalSnapshot.isStaleOdometer, false);

    const staleSnapshot = buildOilWidgetSnapshot({
      motorName: 'Yamaha NMAX',
      currentOdometer: 12000,
      oilStatus: {
        status: 'mendekati',
        statusLabel: 'Mendekati',
        sisaKmDisplay: '400 km tersisa',
        persenSisa: 16,
        sisaHari: 10,
        isOverdue: false,
      },
      odometerReminder: {
        isStale: true,
        daysSinceLastUpdate: 9,
      },
    });

    assert.equal(staleSnapshot.footerNote, 'Belum update odo 9 hari');
    assert.equal(staleSnapshot.isStaleOdometer, true);
  });
});


