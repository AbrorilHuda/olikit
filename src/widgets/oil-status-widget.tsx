'use no memo';
import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

import type { OilWidgetSnapshot } from '@/lib/oil';

export function OilStatusWidget(props: Partial<OilWidgetSnapshot>) {
  'use no memo';

  const motorName = props.motorName ?? 'Olikit';
  const status = props.status ?? 'aman';
  const statusLabel = props.statusLabel ?? 'Aman';
  const sisaKmDisplay = props.sisaKmDisplay ?? 'Buka Olikit untuk mulai';
  const odometerDisplay = props.odometerDisplay ?? '0 km';
  const persenSisa =
    typeof props.persenSisa === 'number'
      ? Math.max(0, Math.min(100, Math.round(props.persenSisa)))
      : 100;
  const footerNote = props.footerNote ?? 'Pantau jadwal ganti oli';
  const isStaleOdometer = Boolean(props.isStaleOdometer);

  const statusColor =
    status === 'segera_ganti'
      ? '#EF4444'
      : status === 'mendekati'
        ? '#F59E0B'
        : '#10B981';

  const statusBadgeBg =
    status === 'segera_ganti'
      ? '#3B181E'
      : status === 'mendekati'
        ? '#382A14'
        : '#122E26';

  const footerColor = isStaleOdometer
    ? '#F59E0B'
    : status === 'segera_ganti'
      ? '#FCA5A5'
      : '#9CA3AF';

  // react-native-android-widget reads flex as an integer (props.getInt("weight"))
  const filledWeight = persenSisa > 0 ? Math.max(4, persenSisa) : 0;
  const emptyWeight = Math.max(0, 100 - filledWeight);

  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#11141B',
        borderRadius: 20,
        borderColor: '#232938',
        borderWidth: 1,
        padding: 14,
      }}>
      {/* Header: Motor name + Status badge */}
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
        <TextWidget
          text={motorName}
          maxLines={1}
          truncate="END"
          style={{
            color: '#F3F4F6',
            fontSize: 13,
            fontWeight: '700',
          }}
        />
        <FlexWidget
          style={{
            backgroundColor: statusBadgeBg,
            borderRadius: 10,
            paddingHorizontal: 8,
            paddingVertical: 3,
          }}>
          <TextWidget
            text={statusLabel}
            maxLines={1}
            style={{
              color: statusColor,
              fontSize: 11,
              fontWeight: '700',
            }}
          />
        </FlexWidget>
      </FlexWidget>

      {/* Main metric: Remaining km & percentage */}
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginTop: 6,
          marginBottom: 6,
        }}>
        <TextWidget
          text={sisaKmDisplay}
          maxLines={1}
          truncate="END"
          style={{
            color: '#FFFFFF',
            fontSize: 19,
            fontWeight: '700',
          }}
        />
        <TextWidget
          text={`${persenSisa}%`}
          maxLines={1}
          style={{
            color: statusColor,
            fontSize: 13,
            fontWeight: '700',
          }}
        />
      </FlexWidget>

      {/* Progress bar */}
      <FlexWidget
        style={{
          width: 'match_parent',
          height: 7,
          flexDirection: 'row',
          backgroundColor: '#252B3B',
          borderRadius: 4,
          overflow: 'hidden',
        }}>
        {filledWeight > 0 ? (
          <FlexWidget
            style={{
              flex: filledWeight,
              height: 'match_parent',
              backgroundColor: statusColor,
              borderRadius: 4,
            }}
          />
        ) : null}
        {emptyWeight > 0 ? (
          <FlexWidget
            style={{
              flex: emptyWeight,
              height: 'match_parent',
            }}
          />
        ) : null}
      </FlexWidget>

      {/* Footer: Current odometer + estimate / stale odometer note */}
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 8,
        }}>
        <TextWidget
          text={`Odo ${odometerDisplay}`}
          maxLines={1}
          style={{
            color: '#9CA3AF',
            fontSize: 11,
            fontWeight: '500',
          }}
        />
        <TextWidget
          text={footerNote}
          maxLines={1}
          truncate="END"
          style={{
            color: footerColor,
            fontSize: 11,
            fontWeight: '500',
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
