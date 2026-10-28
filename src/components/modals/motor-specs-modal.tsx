import { Droplet, Info, ShieldCheck, X } from 'lucide-react-native';
import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { GlassView } from '../ui/glass-view';
import { Radius, Spacing, useAppTheme } from '@/constants/theme';
import { MotorcycleSpecs } from '@/constants/motorcycles';

interface MotorSpecsModalProps {
  visible: boolean;
  specs: MotorcycleSpecs;
  year?: number;
  onClose: () => void;
}

export function MotorSpecsModal({
  visible,
  specs,
  year,
  onClose,
}: MotorSpecsModalProps) {
  const { tokens } = useAppTheme();

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <GlassView
          borderRadius={Radius.modal}
          variant="modal"
          intensity={70}
          style={styles.sheet}
          contentStyle={styles.sheetContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleCol}>
              <Text style={[styles.title, { color: tokens.text }]}>
                Spesifikasi Pelumas
              </Text>
              <Text style={[styles.subtitle, { color: tokens.textMuted }]}>
                {specs.name} {year ? `(${year})` : ''}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={[
                styles.closeBtn,
                { backgroundColor: tokens.glassFillSubtle },
              ]}>
              <X size={18} color={tokens.textMuted} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}>
            {/* Specs Grid Rows */}
            <View
              style={[
                styles.specsCard,
                {
                  backgroundColor: tokens.inputBg,
                  borderColor: tokens.inputBorder,
                },
              ]}>
              <View
                style={[
                  styles.specRow,
                  { borderBottomColor: tokens.separator },
                ]}>
                <View style={styles.specLabelCol}>
                  <Text style={[styles.specLabel, { color: tokens.textMuted }]}>
                    Kapasitas Oli Mesin
                  </Text>
                  <Text style={[styles.specHint, { color: tokens.textSubtle }]}>
                    Saat penggantian periodik
                  </Text>
                </View>
                <Text style={[styles.specValue, { color: tokens.text }]}>
                  {specs.engineOilCapacity}
                </Text>
              </View>

              <View
                style={[
                  styles.specRow,
                  { borderBottomColor: tokens.separator },
                ]}>
                <View style={styles.specLabelCol}>
                  <Text style={[styles.specLabel, { color: tokens.textMuted }]}>
                    Viskositas (Kekentalan)
                  </Text>
                  <Text style={[styles.specHint, { color: tokens.textSubtle }]}>
                    Standar pabrikan resmi
                  </Text>
                </View>
                <Text style={[styles.specValue, { color: tokens.accent }]}>
                  {specs.engineOilViscosity}
                </Text>
              </View>

              <View
                style={[
                  styles.specRow,
                  { borderBottomColor: tokens.separator },
                ]}>
                <View style={styles.specLabelCol}>
                  <Text style={[styles.specLabel, { color: tokens.textMuted }]}>
                    Standar Mutu
                  </Text>
                  <Text style={[styles.specHint, { color: tokens.textSubtle }]}>
                    Sertifikasi pelumas
                  </Text>
                </View>
                <Text style={[styles.specValue, { color: tokens.text }]}>
                  {specs.engineOilStandard}
                </Text>
              </View>

              {specs.gearOilCapacity && (
                <View style={styles.specRow}>
                  <View style={styles.specLabelCol}>
                    <Text style={[styles.specLabel, { color: tokens.textMuted }]}>
                      Kapasitas Oli Gardan
                    </Text>
                    <Text style={[styles.specHint, { color: tokens.textSubtle }]}>
                      Transmisi akhir matic
                    </Text>
                  </View>
                  <Text style={[styles.specValue, { color: tokens.text }]}>
                    {specs.gearOilCapacity}
                  </Text>
                </View>
              )}
            </View>

            {/* Recommended Oils Section */}
            <View style={styles.recomSection}>
              <View style={styles.recomHeader}>
                <ShieldCheck size={16} color={tokens.accent} />
                <Text style={[styles.recomTitle, { color: tokens.textMuted }]}>
                  REKOMENDASI OLI UNTUK MOTOR INI
                </Text>
              </View>

              <View style={styles.oilList}>
                {specs.recommendedOils.map((oil, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.oilItem,
                      {
                        backgroundColor: tokens.glassFill,
                        borderColor: tokens.glassBorder,
                      },
                    ]}>
                    <Droplet size={14} color={tokens.accent} />
                    <Text style={[styles.oilItemText, { color: tokens.text }]}>
                      {oil}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Tips Card */}
            <View
              style={[
                styles.tipsCard,
                {
                  backgroundColor: tokens.accentFill,
                  borderColor: tokens.accentBorder,
                },
              ]}>
              <Info size={16} color={tokens.accent} style={{ marginTop: 2 }} />
              <Text style={[styles.tipsText, { color: tokens.accentText }]}>
                Gunakan oli dengan sertifikasi JASO MB untuk motor matic kopling kering agar kinerja mesin optimal dan hemat bahan bakar.
              </Text>
            </View>
          </ScrollView>
        </GlassView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.horizontal,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheet: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '85%',
  },
  sheetContent: {
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitleCol: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollBody: {
    gap: 16,
    paddingBottom: 8,
  },
  specsCard: {
    borderRadius: Radius.card,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  specLabelCol: {
    flex: 1,
    paddingRight: 12,
  },
  specLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  specHint: {
    fontSize: 11,
    marginTop: 2,
  },
  specValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  recomSection: {
    gap: 8,
  },
  recomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recomTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  oilList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  oilItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.chip,
    borderWidth: 1,
  },
  oilItemText: {
    fontSize: 13,
    fontWeight: '600',
  },
  tipsCard: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  tipsText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
});
