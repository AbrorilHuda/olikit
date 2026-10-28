import { Disc3 } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GlassView } from './glass-view';
import { StatusChip } from './status-chip';
import { Radius, useAppTheme } from '@/constants/theme';
import { GearOilStatus } from '@/types/oil';
import { formatDateIndo, formatKm, formatNumberIndo } from '@/utils/format';

interface GearOilCardProps {
  gearOilStatus: GearOilStatus;
}

export function GearOilCard({ gearOilStatus }: GearOilCardProps) {
  const { tokens } = useAppTheme();

  // Progress Bar Color
  let barColor: string = tokens.accent;
  if (gearOilStatus.status === 'mendekati') {
    barColor = tokens.statusMendekati;
  } else if (gearOilStatus.status === 'segera_ganti') {
    barColor = tokens.statusSegeraGanti;
  }

  const progressRatio = Math.max(0, Math.min(100, gearOilStatus.persenSisa)) / 100;

  return (
    <GlassView
      borderRadius={Radius.card}
      style={styles.card}
      contentStyle={styles.cardContent}>
      {/* Top Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: tokens.glassFillSubtle,
                borderColor: tokens.glassBorder,
              },
            ]}>
            <Disc3 size={16} color={tokens.text} strokeWidth={2.2} />
          </View>
          <View style={styles.titleTextCol}>
            <Text style={[styles.title, { color: tokens.text }]}>
              Oli Gardan
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.subtitle, { color: tokens.textMuted }]}>
              {gearOilStatus.hasRecord && gearOilStatus.lastDate
                ? `Terakhir: ${formatDateIndo(gearOilStatus.lastDate)}`
                : 'Transmisi • Standar ~8.000 km'}
            </Text>
          </View>
        </View>

        <StatusChip
          status={gearOilStatus.status}
          label={gearOilStatus.statusLabel}
        />
      </View>

      {/* Progress Bar Track */}
      <View
        style={[
          styles.progressTrack,
          { backgroundColor: tokens.ringTrack },
        ]}>
        <View
          style={[
            styles.progressBar,
            {
              width: `${Math.round(progressRatio * 100)}%`,
              backgroundColor: barColor,
            },
          ]}
        />
      </View>

      {/* Glanceable Metrics Row */}
      <View style={styles.metricsRow}>
        <View style={styles.metricsLeft}>
          {gearOilStatus.isOverdue ? (
            <Text
              style={[
                styles.kmNumber,
                { color: tokens.statusSegeraGantiText },
              ]}>
              +{formatNumberIndo(gearOilStatus.overdueKm)}{' '}
              <Text style={styles.kmUnit}>km lewat batas</Text>
            </Text>
          ) : (
            <Text style={[styles.kmNumber, { color: tokens.text }]}>
              {formatNumberIndo(gearOilStatus.sisaKm)}{' '}
              <Text style={[styles.kmUnit, { color: tokens.textMuted }]}>
                km tersisa
              </Text>
            </Text>
          )}
        </View>

        <Text style={[styles.percentBadge, { color: tokens.textMuted }]}>
          {gearOilStatus.persenSisa}% • {gearOilStatus.hasRecord ? formatKm(gearOilStatus.kmTerpakai) : '0 km'} pakai
        </Text>
      </View>
    </GlassView>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  cardContent: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    paddingRight: 8,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: Radius.chip,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleTextCol: {
    flex: 1,
    gap: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '400',
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    width: '100%',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricsLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  kmNumber: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  kmUnit: {
    fontSize: 12,
    fontWeight: '500',
  },
  percentBadge: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: -0.1,
  },
});
