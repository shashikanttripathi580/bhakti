import React, { useEffect, useState } from 'react';
import { AppState, Share, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  buildGitaShareMessage,
  getDailyGitaShlokIndex,
  GITA_SHLOKAS,
} from '@/constants/gitaShlokas';
import { useAppTheme } from '@/store/useThemeStore';

export const DailyGitaCard: React.FC = () => {
  const theme = useAppTheme();
  const [todayIndex, setTodayIndex] = useState<number>(() => getDailyGitaShlokIndex());
  const [activeIndex, setActiveIndex] = useState<number>(() => getDailyGitaShlokIndex());

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        const latestTodayIndex = getDailyGitaShlokIndex();
        setTodayIndex((prevToday) => {
          if (prevToday !== latestTodayIndex) {
            setActiveIndex(latestTodayIndex);
          }
          return latestTodayIndex;
        });
      }
    });

    return () => subscription.remove();
  }, []);

  const totalCount = GITA_SHLOKAS.length;
  const shlok = GITA_SHLOKAS[activeIndex] ?? GITA_SHLOKAS[0];
  const isTodayShlok = activeIndex === todayIndex;

  const triggerHaptic = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // Safe no-op on devices without haptic hardware
    }
  };

  const handleStep = (delta: number) => {
    triggerHaptic();
    setActiveIndex((prev) => (prev + delta + totalCount) % totalCount);
  };

  const handleResetToday = () => {
    triggerHaptic();
    const freshToday = getDailyGitaShlokIndex();
    setTodayIndex(freshToday);
    setActiveIndex(freshToday);
  };

  const handleShare = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Safe no-op
    }

    const message = buildGitaShareMessage(shlok);
    try {
      await Share.share({
        message,
        title: `श्रीमद्भगवद्गीता — अध्याय ${shlok.chapter}, श्लोक ${shlok.verse}`,
      });
    } catch {
      // Ignore user cancellation / share sheet dismiss
    }
  };

  return (
    <View
      style={{
        elevation: 2,
        backgroundColor: theme.surface,
        borderColor: theme.border,
        borderWidth: 1,
      }}
      className="rounded-2xl p-5 mb-6"
    >
      {/* Header Row */}
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center flex-1 mr-2">
          <View
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: theme.goldBright,
              marginRight: 6,
            }}
          />
          <Text
            numberOfLines={1}
            style={{ color: theme.gold }}
            className="font-bold text-xs uppercase tracking-wider"
          >
            {isTodayShlok ? 'आज का गीता श्लोक' : 'पावन गीता श्लोक'}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: theme.primarySoft,
            borderColor: theme.primaryBorder,
          }}
          className="px-2.5 py-0.5 rounded-full border"
        >
          <Text style={{ color: theme.primary }} className="text-[10px] font-bold">
            {`GITA ${shlok.chapter}.${shlok.verse}`}
          </Text>
        </View>
      </View>

      {/* Sanskrit Verse */}
      <Text
        style={{ color: theme.textPrimary, lineHeight: 26 }}
        className="text-base font-serif italic text-center my-2.5"
      >
        {`"${shlok.sanskrit}"`}
      </Text>

      {/* Hindi Simple Meaning */}
      <View
        style={{
          backgroundColor: theme.surfaceAlt,
          borderColor: theme.border,
          borderWidth: 1,
        }}
        className="rounded-xl px-3.5 py-2.5 mt-1 mb-2.5"
      >
        <Text
          style={{ color: theme.textSecondary, lineHeight: 19 }}
          className="text-xs text-center font-medium"
        >
          {shlok.hindiMeaning}
        </Text>
      </View>

      {/* English Insight */}
      <Text
        style={{ color: theme.textMuted }}
        className="text-[11px] text-center leading-relaxed mb-4"
      >
        {shlok.englishMeaning}
      </Text>

      {/* Divider + Navigation & WhatsApp Share Controls */}
      <View
        style={{ borderTopColor: theme.border, borderTopWidth: 1 }}
        className="pt-3 flex-row items-center justify-between"
      >
        <View className="flex-row items-center" style={{ gap: 6 }}>
          <TouchableOpacity
            onPress={() => handleStep(-1)}
            activeOpacity={0.75}
            style={{
              backgroundColor: theme.surfaceAlt,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="w-8 h-8 rounded-full items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel="पिछला गीता श्लोक"
          >
            <Ionicons name="chevron-back" size={15} color={theme.textSecondary} />
          </TouchableOpacity>

          <Text style={{ color: theme.textMuted }} className="text-[11px] font-semibold px-1">
            {`${activeIndex + 1}/${totalCount}`}
          </Text>

          <TouchableOpacity
            onPress={() => handleStep(1)}
            activeOpacity={0.75}
            style={{
              backgroundColor: theme.surfaceAlt,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="w-8 h-8 rounded-full items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel="अगला गीता श्लोक"
          >
            <Ionicons name="chevron-forward" size={15} color={theme.textSecondary} />
          </TouchableOpacity>

          {!isTodayShlok ? (
            <TouchableOpacity
              onPress={handleResetToday}
              activeOpacity={0.8}
              style={{
                backgroundColor: theme.goldSoft,
                borderColor: theme.goldBorder,
                borderWidth: 1,
              }}
              className="px-2.5 py-1 rounded-full ml-0.5"
              accessibilityRole="button"
              accessibilityLabel="आज का श्लोक देखें"
            >
              <Text style={{ color: theme.gold }} className="text-[10px] font-bold">
                आज का
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          onPress={handleShare}
          activeOpacity={0.82}
          style={{
            backgroundColor: theme.isDark ? 'rgba(37, 211, 102, 0.16)' : 'rgba(22, 163, 74, 0.12)',
            borderColor: theme.isDark ? 'rgba(37, 211, 102, 0.4)' : 'rgba(22, 163, 74, 0.35)',
            borderWidth: 1,
          }}
          className="px-3 py-1.5 rounded-full flex-row items-center"
          accessibilityRole="button"
          accessibilityLabel="श्लोक WhatsApp या अन्य ऐप पर शेयर करें"
        >
          <Ionicons
            name="logo-whatsapp"
            size={14}
            color={theme.isDark ? '#4ADE80' : '#15803D'}
            style={{ marginRight: 5 }}
          />
          <Text
            style={{ color: theme.isDark ? '#4ADE80' : '#15803D' }}
            className="text-[11px] font-bold"
          >
            शेयर करें
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
