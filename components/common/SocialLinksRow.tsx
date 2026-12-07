import React from 'react';
import { View, Text, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '@/store/useThemeStore';

export interface SocialLinkItem {
  id: 'youtube' | 'instagram' | 'facebook';
  label: string;
  handle: string;
  url: string;
  iconName: 'logo-youtube' | 'logo-instagram' | 'logo-facebook';
  color: string;
  backgroundColor: string;
  borderColor: string;
}

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@NirakaarTmmBhakti',
    url: 'https://www.youtube.com/@NirakaarTmmBhakti',
    iconName: 'logo-youtube',
    color: '#FF3B30',
    backgroundColor: 'rgba(255, 59, 48, 0.14)',
    borderColor: 'rgba(255, 59, 48, 0.4)',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@nirakaartmmbhaktimay',
    url: 'https://www.instagram.com/nirakaartmmbhaktimay/',
    iconName: 'logo-instagram',
    color: '#E4405F',
    backgroundColor: 'rgba(228, 64, 95, 0.14)',
    borderColor: 'rgba(228, 64, 95, 0.4)',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'Nirakaar Bhaktimay',
    url: 'https://www.facebook.com/profile.php?id=61582071489082',
    iconName: 'logo-facebook',
    color: '#3B82F6',
    backgroundColor: 'rgba(59, 130, 246, 0.14)',
    borderColor: 'rgba(59, 130, 246, 0.4)',
  },
];

export async function openSocialUrl(url: string): Promise<void> {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Fallback when haptics are unavailable
  }

  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('लिंक खुल नहीं सका', 'कृपया इंटरनेट कनेक्शन जाँचें और पुनः प्रयास करें।');
  }
}

interface SocialLinksRowProps {
  variant?: 'compact' | 'cards';
}

export const SocialLinksRow: React.FC<SocialLinksRowProps> = ({ variant = 'compact' }) => {
  const theme = useAppTheme();

  if (variant === 'cards') {
    return (
      <View className="flex-row" style={{ gap: 10 }}>
        {SOCIAL_LINKS.map((item) => (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.85}
            onPress={() => void openSocialUrl(item.url)}
            style={{
              backgroundColor: theme.isDark ? item.backgroundColor : theme.surface,
              borderColor: item.borderColor,
              borderWidth: 1,
            }}
            className="flex-1 py-3 px-2 rounded-xl items-center justify-center"
            accessibilityRole="link"
            accessibilityLabel={`Open ${item.label}`}
          >
            <Ionicons name={item.iconName} size={22} color={item.color} />
            <Text style={{ color: theme.textPrimary }} className="text-xs font-bold mt-1.5">
              {item.label}
            </Text>
            <Text style={{ color: theme.textMuted }} className="text-[10px] mt-0.5" numberOfLines={1}>
              {item.handle}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  return (
    <View className="flex-row items-center" style={{ gap: 8 }}>
      {SOCIAL_LINKS.map((item) => (
        <TouchableOpacity
          key={item.id}
          activeOpacity={0.82}
          onPress={() => void openSocialUrl(item.url)}
          style={{
            backgroundColor: item.backgroundColor,
            borderColor: item.borderColor,
            borderWidth: 1,
          }}
          className="w-9 h-9 rounded-full items-center justify-center"
          accessibilityRole="link"
          accessibilityLabel={`Open ${item.label}`}
        >
          <Ionicons name={item.iconName} size={18} color={item.color} />
        </TouchableOpacity>
      ))}
    </View>
  );
};
