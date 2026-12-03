import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { ChevronRight, Gauge, Plus, Settings as SettingsIcon } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { MotorSpecsModal } from '@/components/modals/motor-specs-modal';
import { OnboardingModal } from '@/components/modals/onboarding-modal';
import { SettingsModal } from '@/components/modals/settings-modal';
import { UpdateOdometerModal } from '@/components/modals/update-odometer-modal';
import { BackgroundGlow } from '@/components/ui/background-glow';
import { GearOilCard } from '@/components/ui/gear-oil-card';
import { MainButton } from '@/components/ui/main-button';
import { OilRingCard } from '@/components/ui/oil-ring';
import { StatTile } from '@/components/ui/stat-tile';
import { getMotorcycleSpecs } from '@/constants/motorcycles';
import { Radius, Spacing, useAppTheme } from '@/constants/theme';
import { useOil } from '@/context/oil-context';
import { subscribeToOdometerReminderTap } from '@/services/notifications';
import { formatKm } from '@/utils/format';

export default function HomeScreen() {
  const { tokens } = useAppTheme();
  const {
    motorcycle,
    oilStatus,
    gearOilStatus,
    odometerReminder,
    settings,
    completeOnboarding,
  } = useOil();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [showSettings, setShowSettings] = useState(false);
  const [showUpdateOdo, setShowUpdateOdo] = useState(false);
  const [showSpecsModal, setShowSpecsModal] = useState(false);

  const specs = useMemo(
    () => getMotorcycleSpecs(motorcycle.name),
    [motorcycle.name]
  );

  // Open Update Odometer modal when user taps the weekly odometer reminder notification
  useEffect(() => {
    if (!settings.onboarded) return;
    return subscribeToOdometerReminderTap(() => {
      setShowUpdateOdo(true);
    });
  }, [settings.onboarded]);

  const handleOpenSettings = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // web ignore
    }
    setShowSettings(true);
  };

  const handleOpenCheckOdo = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // web ignore
    }
    setShowUpdateOdo(true);
  };

  const handleNavigateCatat = () => {
    router.push('/catat');
  };

  const bottomScrollPadding = Math.max(
    Spacing.tabBarHeight + Spacing.tabBarBottom + 36,
    insets.bottom + Spacing.tabBarHeight + 36
  );

  return (
    <View style={styles.container}>
      <BackgroundGlow />

      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: bottomScrollPadding },
          ]}>
          {/* Header Row */}
          <View style={styles.header}>
            <View style={styles.headerLeftCol}>
              <View style={styles.headerSubRow}>
                <Text style={[styles.headerSubtitle, { color: tokens.textMuted }]}>
                  Motor saya
                </Text>
                <View
                  style={[
                    styles.yearBadge,
                    {
                      backgroundColor: tokens.glassFillSubtle,
                      borderColor: tokens.glassBorder,
                    },
                  ]}>
                  <Text style={[styles.yearText, { color: tokens.textMuted }]}>
                    {motorcycle.year}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => setShowSpecsModal(true)}
                accessibilityRole="button"
                accessibilityLabel="Lihat spesifikasi pelumas motor"
                style={({ pressed }) => [
                  styles.motorRow,
                  pressed && { opacity: 0.75 },
                ]}>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[styles.motorName, { color: tokens.text }]}>
                  {motorcycle.name.replace(/^(Honda|Yamaha|Suzuki|Vespa)\s+/i, '')}
                </Text>
                <View
                  style={[
                    styles.specsPill,
                    {
                      backgroundColor: tokens.glassFillSubtle,
                      borderColor: tokens.glassBorder,
                    },
                  ]}>
                  <Text style={[styles.specsPillText, { color: tokens.accent }]}>
                    Spesifikasi
                  </Text>
                  <ChevronRight size={12} color={tokens.accent} strokeWidth={2.5} />
                </View>
              </Pressable>
            </View>

            {/* Settings button */}
            <Pressable
              onPress={handleOpenSettings}
              accessibilityRole="button"
              accessibilityLabel="Pengaturan"
              style={({ pressed }) => [
                styles.iconButton,
                {
                  backgroundColor: tokens.glassFill,
                  borderColor: tokens.glassBorder,
                },
                pressed && { opacity: 0.7 },
              ]}>
              <SettingsIcon size={20} color={tokens.text} strokeWidth={1.8} />
            </Pressable>
          </View>

          {/* Hero Ring Card */}
          <OilRingCard
            oilStatus={oilStatus}
            specsSubtitle={`Kapasitas ${specs.engineOilCapacity} • ${specs.engineOilViscosity}`}
            onPressSpecs={() => setShowSpecsModal(true)}
          />

          {/* Gear Oil (Oli Gardan) Card */}
          <GearOilCard gearOilStatus={gearOilStatus} />

          {/* Stat Tiles (Side-by-side) */}
          <View style={styles.statsRow}>
            <StatTile
              label="Odometer"
              value={formatKm(motorcycle.currentOdometer)}
              subValue={
                odometerReminder.isStale && odometerReminder.daysSinceLastUpdate !== null
                  ? `Belum update ${odometerReminder.daysSinceLastUpdate} hari >`
                  : 'Cek & perbarui >'
              }
              icon={<Gauge size={16} color={tokens.textMuted} />}
              onPress={handleOpenCheckOdo}
            />

            <StatTile
              label="Rata-rata harian"
              value={
                oilStatus.hasDailyAverage && oilStatus.rataHarian
                  ? `${oilStatus.rataHarian} km/hari`
                  : '-'
              }
              subValue={
                oilStatus.hasDailyAverage
                  ? 'Berdasarkan odometer'
                  : 'Perbarui odometer untuk perkiraan'
              }
            />
          </View>

          {/* Action Buttons: Cek Odometer & Catat Ganti Oli */}
          <View style={styles.actionSection}>
            <MainButton
              title="Cek Odometer"
              icon={<Gauge size={20} color={tokens.onButton} strokeWidth={2.2} />}
              onPress={handleOpenCheckOdo}
              style={styles.primaryBtn}
            />

            <MainButton
              title="Catat Ganti Oli"
              variant="secondary"
              icon={<Plus size={18} color={tokens.text} strokeWidth={2.2} />}
              onPress={handleNavigateCatat}
            />
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Motor Specs Modal */}
      <MotorSpecsModal
        visible={showSpecsModal}
        specs={specs}
        year={motorcycle.year}
        onClose={() => setShowSpecsModal(false)}
      />

      {/* Cek Odometer Modal */}
      <UpdateOdometerModal
        visible={showUpdateOdo}
        onClose={() => setShowUpdateOdo(false)}
      />

      {/* Settings Modal */}
      <SettingsModal
        visible={showSettings}
        onClose={() => setShowSettings(false)}
      />

      {/* Onboarding Modal (if first time) */}
      <OnboardingModal
        visible={!settings.onboarded}
        onComplete={completeOnboarding}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.horizontal,
    paddingTop: Platform.OS === 'android' ? 16 : 8,
    paddingBottom: Spacing.tabBarHeight + Spacing.tabBarBottom + 32,
    gap: Spacing.cardGap,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    paddingVertical: 4,
  },
  headerLeftCol: {
    flex: 1,
    paddingRight: 12,
  },
  headerSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  motorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  motorName: {
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.7,
    flexShrink: 1,
  },
  specsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.chip,
    borderWidth: 1,
  },
  specsPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  yearBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.chip,
    borderWidth: 1,
  },
  yearText: {
    fontSize: 12,
    fontWeight: '600',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.cardGap,
    width: '100%',
  },
  actionSection: {
    marginTop: 4,
    width: '100%',
    gap: 10,
  },
  primaryBtn: {
    marginBottom: 2,
  },
});
