import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';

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
  return (
    <View className="flex-row items-center justify-between px-5 pt-3 pb-4 border-b border-neutral-900 bg-[#121212]">
      <View className="flex-1">
        <View className="flex-row items-center">
          <View
            style={{
              backgroundColor: 'rgba(255, 127, 80, 0.15)',
              borderColor: 'rgba(255, 127, 80, 0.3)',
            }}
            className="w-8 h-8 rounded-full items-center justify-center mr-2.5 border"
          >
            <Text className="text-[#FF7F50] font-bold text-lg leading-none">ॐ</Text>
          </View>
          <Text className="text-xl font-bold text-white tracking-wide">
            {title}
          </Text>
        </View>
        {subtitle ? (
          <Text className="text-xs text-neutral-400 mt-1 pl-10 font-medium">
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
          className="w-10 h-10 rounded-full bg-[#1E1E1E] border border-neutral-800 items-center justify-center active:bg-neutral-800"
          accessibilityLabel={rightAction.accessibilityLabel}
        >
          {rightAction.icon}
        </TouchableOpacity>
      ) : null}
    </View>
  );
};
