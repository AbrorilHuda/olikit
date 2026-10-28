import * as Haptics from 'expo-haptics';
import {
  Calendar,
  Check,
  DollarSign,
  MapPin,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { DatePickerModal } from './date-picker-modal';
import { GlassView } from '../ui/glass-view';
import { MainButton } from '../ui/main-button';
import { Radius, useAppTheme } from '@/constants/theme';
import { OilChangeRecord } from '@/types/oil';
import { formatDateIndo, formatLocalDateToYMD } from '@/utils/format';

interface EditOilModalProps {
  visible: boolean;
  record: OilChangeRecord | null;
  onClose: () => void;
  onSave: (record: OilChangeRecord) => Promise<void>;
}

const POPULAR_OILS = [
  'AHM MPX2',
  'AHM SPX2',
  'Castrol Power1',
  'Shell Advance',
  'Motul Scooter',
];

export function EditOilModal({
  visible,
  record,
  onClose,
  onSave,
}: EditOilModalProps) {
  if (!visible || !record) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <EditOilModalContent
        key={record.id}
        record={record}
        onClose={onClose}
        onSave={onSave}
      />
    </Modal>
  );
}

function EditOilModalContent({
  record,
  onClose,
  onSave,
}: {
  record: OilChangeRecord;
  onClose: () => void;
  onSave: (record: OilChangeRecord) => Promise<void>;
}) {
  const { tokens } = useAppTheme();

  // Form states initialized with record values
  const [odometer, setOdometer] = useState<string>(record.odometer.toString());
  const [serviceDate, setServiceDate] = useState<Date>(() => {
    try {
      const parts = record.date.split('-');
      if (parts.length === 3) {
        return new Date(
          parseInt(parts[0], 10),
          parseInt(parts[1], 10) - 1,
          parseInt(parts[2], 10)
        );
      }
      return new Date(record.date);
    } catch {
      return new Date();
    }
  });
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);

  const isPredefined = POPULAR_OILS.includes(record.oilBrand);
  const [oilBrand, setOilBrand] = useState<string>(
    isPredefined ? record.oilBrand : 'Lainnya'
  );
  const [customBrand, setCustomBrand] = useState<string>(
    isPredefined ? '' : record.oilBrand
  );

  const [price, setPrice] = useState<string>(record.price.toString());
  const [workshop, setWorkshop] = useState<string>(record.workshop);
  const [includesGearOil, setIncludesGearOil] = useState<boolean>(
    record.includesGearOil
  );
  const [isEstimate, setIsEstimate] = useState<boolean>(record.isEstimate);

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSelectOil = (brand: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setOilBrand(brand);
  };

  const handleSave = async () => {
    const odoNum = parseInt(odometer, 10);
    if (isNaN(odoNum) || odoNum <= 0) {
      setErrorMsg('Odometer harus berupa angka yang valid');
      return;
    }

    const priceNum = parseInt(price.replace(/[^\d]/g, ''), 10) || 0;
    const finalBrand =
      oilBrand === 'Lainnya' ? customBrand.trim() || 'Oli Mesin' : oilBrand;

    setIsSaving(true);
    try {
      await onSave({
        ...record,
        date: formatLocalDateToYMD(serviceDate),
        odometer: odoNum,
        oilBrand: finalBrand,
        price: priceNum,
        workshop: workshop.trim() || 'Bengkel',
        includesGearOil,
        isEstimate,
      });

      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}

      onClose();
    } catch {
      setErrorMsg('Gagal menyimpan perubahan');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} />

      <GlassView
        borderRadius={Radius.modal}
        variant="modal"
        intensity={70}
        style={styles.modalSheet}
        contentStyle={styles.modalContent}>
        {/* Header */}
        <View style={styles.modalHeader}>
          <View>
            <Text style={[styles.title, { color: tokens.text }]}>
              Edit Riwayat Oli
            </Text>
            <Text style={[styles.subtitle, { color: tokens.textMuted }]}>
              Perbarui catatan tanggal {formatDateIndo(record.date)}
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
          {/* Error Message */}
          {errorMsg && (
            <View
              style={[
                styles.errorBox,
                {
                  backgroundColor: tokens.statusSegeraGantiFill,
                  borderColor: tokens.statusSegeraGantiBorder,
                },
              ]}>
              <Text
                style={[
                  styles.errorText,
                  { color: tokens.statusSegeraGantiText },
                ]}>
                {errorMsg}
              </Text>
            </View>
          )}

          {/* Odometer Field */}
          <View style={styles.fieldBlock}>
            <Text style={[styles.fieldLabel, { color: tokens.textMuted }]}>
              ODOMETER (KM)
            </Text>
            <View
              style={[
                styles.inputRow,
                {
                  backgroundColor: tokens.inputBg,
                  borderColor: tokens.inputBorder,
                },
              ]}>
              <TextInput
                value={odometer}
                onChangeText={(val) => {
                  setOdometer(val.replace(/[^0-9]/g, ''));
                  setErrorMsg(null);
                }}
                keyboardType="number-pad"
                style={[styles.textInput, { color: tokens.text }]}
                placeholder="40000"
                placeholderTextColor={tokens.textSubtle}
              />
              <Text style={[styles.inputUnit, { color: tokens.textMuted }]}>
                km
              </Text>
            </View>
          </View>

          {/* Tanggal Servis */}
          <View style={styles.fieldBlock}>
            <Text style={[styles.fieldLabel, { color: tokens.textMuted }]}>
              TANGGAL SERVIS
            </Text>
            <Pressable
              onPress={() => setShowDatePicker(true)}
              style={({ pressed }) => [
                styles.dateButton,
                {
                  backgroundColor: tokens.inputBg,
                  borderColor: tokens.inputBorder,
                },
                pressed && { opacity: 0.7 },
              ]}>
              <Calendar size={18} color={tokens.textMuted} />
              <Text style={[styles.dateButtonText, { color: tokens.text }]}>
                {formatDateIndo(serviceDate)}
              </Text>
            </Pressable>
          </View>

          {/* Merek Oli */}
          <View style={styles.fieldBlock}>
            <Text style={[styles.fieldLabel, { color: tokens.textMuted }]}>
              MEREK OLI
            </Text>
            <View style={styles.chipList}>
              {POPULAR_OILS.map((brand) => {
                const isSelected = oilBrand === brand;
                return (
                  <Pressable
                    key={brand}
                    onPress={() => handleSelectOil(brand)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: isSelected
                          ? tokens.chipSelected
                          : tokens.glassFill,
                        borderColor: isSelected
                          ? tokens.chipSelected
                          : tokens.glassBorder,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: isSelected
                            ? tokens.chipSelectedText
                            : tokens.text,
                        },
                      ]}>
                      {brand}
                    </Text>
                  </Pressable>
                );
              })}
              <Pressable
                onPress={() => handleSelectOil('Lainnya')}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      oilBrand === 'Lainnya'
                        ? tokens.chipSelected
                        : tokens.glassFill,
                    borderColor:
                      oilBrand === 'Lainnya'
                        ? tokens.chipSelected
                        : tokens.glassBorder,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    {
                      color:
                        oilBrand === 'Lainnya'
                          ? tokens.chipSelectedText
                          : tokens.text,
                    },
                  ]}>
                  Lainnya
                </Text>
              </Pressable>
            </View>

            {oilBrand === 'Lainnya' && (
              <View
                style={[
                  styles.inputRow,
                  {
                    backgroundColor: tokens.inputBg,
                    borderColor: tokens.inputBorder,
                    marginTop: 8,
                  },
                ]}>
                <TextInput
                  value={customBrand}
                  onChangeText={setCustomBrand}
                  style={[styles.textInput, { color: tokens.text }]}
                  placeholder="Ketik merek oli..."
                  placeholderTextColor={tokens.textSubtle}
                />
              </View>
            )}
          </View>

          {/* Biaya & Bengkel */}
          <View style={styles.fieldBlock}>
            <Text style={[styles.fieldLabel, { color: tokens.textMuted }]}>
              BIAYA & BENGKEL
            </Text>
            <View
              style={[
                styles.inputRow,
                {
                  backgroundColor: tokens.inputBg,
                  borderColor: tokens.inputBorder,
                  marginBottom: 8,
                },
              ]}>
              <DollarSign size={18} color={tokens.textMuted} />
              <TextInput
                value={price}
                onChangeText={(val) => setPrice(val.replace(/[^0-9]/g, ''))}
                keyboardType="number-pad"
                style={[styles.textInput, { color: tokens.text }]}
                placeholder="65000"
                placeholderTextColor={tokens.textSubtle}
              />
              <Text style={[styles.inputUnit, { color: tokens.textMuted }]}>
                Rp
              </Text>
            </View>

            <View
              style={[
                styles.inputRow,
                {
                  backgroundColor: tokens.inputBg,
                  borderColor: tokens.inputBorder,
                },
              ]}>
              <MapPin size={18} color={tokens.textMuted} />
              <TextInput
                value={workshop}
                onChangeText={setWorkshop}
                style={[styles.textInput, { color: tokens.text }]}
                placeholder="Nama bengkel..."
                placeholderTextColor={tokens.textSubtle}
              />
            </View>
          </View>

          {/* Toggle Oli Gardan */}
          <View
            style={[
              styles.switchRow,
              { borderBottomColor: tokens.separator },
            ]}>
            <View style={styles.switchInfo}>
              <Text style={[styles.switchTitle, { color: tokens.text }]}>
                Termasuk Oli Gardan
              </Text>
              <Text
                style={[styles.switchSubtitle, { color: tokens.textMuted }]}>
                Tandai jika ganti oli transmisi matic
              </Text>
            </View>
            <Switch
              value={includesGearOil}
              onValueChange={(val) => {
                try {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                } catch {}
                setIncludesGearOil(val);
              }}
              trackColor={{
                false: tokens.inputBorder,
                true: tokens.accent,
              }}
              thumbColor={Platform.OS === 'android' ? '#ffffff' : undefined}
            />
          </View>

          {/* Toggle Perkiraan */}
          <View style={styles.switchRow}>
            <View style={styles.switchInfo}>
              <Text style={[styles.switchTitle, { color: tokens.text }]}>
                Data Perkiraan
              </Text>
              <Text
                style={[styles.switchSubtitle, { color: tokens.textMuted }]}>
                Tandai jika angka ini perkiraan (bukan nota resmi)
              </Text>
            </View>
            <Switch
              value={isEstimate}
              onValueChange={(val) => {
                try {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                } catch {}
                setIsEstimate(val);
              }}
              trackColor={{
                false: tokens.inputBorder,
                true: tokens.accent,
              }}
              thumbColor={Platform.OS === 'android' ? '#ffffff' : undefined}
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <MainButton
              title={isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
              icon={<Check size={18} color={tokens.onButton} strokeWidth={2.4} />}
              onPress={handleSave}
            />
          </View>
        </ScrollView>

        {/* Date Picker Modal */}
        <DatePickerModal
          visible={showDatePicker}
          selectedDate={serviceDate}
          onClose={() => setShowDatePicker(false)}
          onSelectDate={(d) => {
            setServiceDate(d);
            setShowDatePicker(false);
          }}
          maxDate={new Date()}
        />
      </GlassView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalSheet: {
    maxHeight: '90%',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  modalContent: {
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollBody: {
    gap: 16,
    paddingBottom: 24,
  },
  errorBox: {
    padding: 12,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '500',
  },
  fieldBlock: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Radius.chip,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  inputUnit: {
    fontSize: 14,
    fontWeight: '600',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Radius.chip,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
  },
  dateButtonText: {
    fontSize: 15,
    fontWeight: '500',
  },
  chipList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.chip,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  switchInfo: {
    flex: 1,
    paddingRight: 16,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  switchSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  actionRow: {
    marginTop: 10,
  },
});
