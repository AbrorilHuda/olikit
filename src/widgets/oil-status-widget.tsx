import {
  Column,
  LinearProgressIndicator,
  Row,
  Spacer,
  Text,
} from '@expo/ui/jetpack-compose';
import {
  background,
  fillMaxSize,
  fillMaxWidth,
  height,
  padding,
  paddingAll,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

import type { OilWidgetSnapshot } from '@/lib/oil';

const OilStatusWidget = (props: Partial<OilWidgetSnapshot>) => {
  'widget';

  const motorName = props?.motorName ?? 'Olikit';
  const status = props?.status ?? 'aman';
  const statusLabel = props?.statusLabel ?? 'Aman';
  const sisaKmDisplay = props?.sisaKmDisplay ?? 'Buka Olikit untuk mulai';
  const odometerDisplay = props?.odometerDisplay ?? '0 km';
  const persenSisa = typeof props?.persenSisa === 'number' ? props.persenSisa : 100;
  const progress =
    typeof props?.progress === 'number'
      ? Math.max(0, Math.min(1, props.progress))
      : 1;
  const footerNote = props?.footerNote ?? 'Pantau jadwal ganti oli';
  const isStaleOdometer = Boolean(props?.isStaleOdometer);

  const statusColor =
    status === 'segera_ganti'
      ? '#EF4444'
      : status === 'mendekati'
        ? '#F59E0B'
        : '#10B981';

  const footerColor = isStaleOdometer
    ? '#F59E0B'
    : status === 'segera_ganti'
      ? '#FCA5A5'
      : '#9CA3AF';

  return (
    <Column
      verticalArrangement="spaceBetween"
      modifiers={[fillMaxSize(), background('#11141B'), paddingAll(14)]}>
      {/* Header: Motor name + Status badge */}
      <Row
        horizontalArrangement="spaceBetween"
        verticalAlignment="center"
        modifiers={[fillMaxWidth()]}>
        <Text
          color="#F3F4F6"
          maxLines={1}
          style={{ fontSize: 13, fontWeight: 'bold' }}>
          {motorName}
        </Text>
        <Text
          color={statusColor}
          maxLines={1}
          modifiers={[background('#1B202C'), padding(8, 3, 8, 3)]}
          style={{ fontSize: 11, fontWeight: 'bold' }}>
          {statusLabel}
        </Text>
      </Row>

      <Spacer modifiers={[height(6)]} />

      {/* Main metric: Remaining km & percentage */}
      <Row
        horizontalArrangement="spaceBetween"
        verticalAlignment="bottom"
        modifiers={[fillMaxWidth()]}>
        <Text
          color="#FFFFFF"
          maxLines={1}
          style={{ fontSize: 19, fontWeight: 'bold' }}>
          {sisaKmDisplay}
        </Text>
        <Text
          color={statusColor}
          maxLines={1}
          style={{ fontSize: 13, fontWeight: 'bold' }}>
          {`${persenSisa}%`}
        </Text>
      </Row>

      <Spacer modifiers={[height(6)]} />

      {/* Progress bar */}
      <LinearProgressIndicator
        progress={progress}
        color={statusColor}
        trackColor="#252B3B"
        modifiers={[fillMaxWidth(), height(6)]}
      />

      <Spacer modifiers={[height(8)]} />

      {/* Footer: Current odometer + estimate / stale reminder */}
      <Row
        horizontalArrangement="spaceBetween"
        verticalAlignment="center"
        modifiers={[fillMaxWidth()]}>
        <Text
          color="#9CA3AF"
          maxLines={1}
          style={{ fontSize: 11, fontWeight: '500' }}>
          {`Odo ${odometerDisplay}`}
        </Text>
        <Text
          color={footerColor}
          maxLines={1}
          style={{ fontSize: 11, fontWeight: '500' }}>
          {footerNote}
        </Text>
      </Row>
    </Column>
  );
};

export default createWidget<Partial<OilWidgetSnapshot>>(
  'OilStatusWidget',
  OilStatusWidget
);
