import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '@/store/useThemeStore';

export interface HeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: {
    icon: React.ReactNode;
    onPress: () => void;
    accessibilityLabel?: string;
  };
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  rightAction,
}) => {
  const theme = useAppTheme();

  return (
    <View
      style={{
        backgroundColor: theme.background,
        borderBottomColor: theme.borderSubtle,
        borderBottomWidth: 1,
      }}
      className="flex-row items-center justify-between px-5 pt-3 pb-4"
    >
      <View className="flex-1">
        <View className="flex-row items-center">
          <View
            style={{
              backgroundColor: theme.primarySoft,
              borderColor: theme.primaryBorder,
            }}
            className="w-8 h-8 rounded-full items-center justify-center mr-2.5 border"
          >
            <Text style={{ color: theme.primary }} className="font-bold text-lg leading-none">
              ॐ
            </Text>
          </View>
          <Text style={{ color: theme.textPrimary }} className="text-xl font-bold tracking-wide">
            {title}
          </Text>
        </View>
        {subtitle ? (
          <Text style={{ color: theme.textMuted }} className="text-xs mt-1 pl-10 font-medium">
            {subtitle}
          </Text>
        ) : null}
      </View>

      {rightAction ? (
        <TouchableOpacity
          onPress={() => {
            try {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            } catch {
              // Fallback
            }
            rightAction.onPress();
          }}
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
          }}
          className="w-10 h-10 rounded-full items-center justify-center"
          accessibilityLabel={rightAction.accessibilityLabel}
        >
          {rightAction.icon}
        </TouchableOpacity>
      ) : null}
    </View>
  );
};
