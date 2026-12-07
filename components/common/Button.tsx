import React from 'react';
import { TouchableOpacity, Text, GestureResponderEvent, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { OmSpinner } from '@/components/common/OmLoader';
import { useAppTheme } from '@/store/useThemeStore';

export interface ButtonProps {
  title: string;
  onPress: (event: GestureResponderEvent) => void;
  variant?: 'primary' | 'secondary' | 'gold' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  hapticFeedback?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  disabled = false,
  loading = false,
  className = '',
  hapticFeedback = true,
}) => {
  const theme = useAppTheme();

  const handlePress = (e: GestureResponderEvent) => {
    if (disabled || loading) return;
    if (hapticFeedback) {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {
        // Fallback
      }
    }
    onPress(e);
  };

  const getVariantStyle = () => {
    switch (variant) {
      case 'primary':
        return {
          container: { backgroundColor: theme.primary, borderWidth: 0 },
          textColor: '#FFFFFF',
          weight: '600' as const,
        };
      case 'gold':
        return {
          container: { backgroundColor: theme.goldBright, borderWidth: 0 },
          textColor: '#121212',
          weight: '700' as const,
        };
      case 'secondary':
        return {
          container: {
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
          },
          textColor: theme.textSecondary,
          weight: '500' as const,
        };
      case 'outline':
        return {
          container: {
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderColor: theme.primary,
          },
          textColor: theme.primary,
          weight: '600' as const,
        };
      case 'ghost':
        return {
          container: { backgroundColor: 'transparent', borderWidth: 0 },
          textColor: theme.textMuted,
          weight: '500' as const,
        };
      default:
        return {
          container: { backgroundColor: theme.primary, borderWidth: 0 },
          textColor: '#FFFFFF',
          weight: '600' as const,
        };
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return { container: 'py-2 px-3 rounded-lg', text: 'text-xs' };
      case 'lg':
        return { container: 'py-4 px-6 rounded-2xl', text: 'text-lg' };
      case 'md':
      default:
        return { container: 'py-3 px-5 rounded-xl', text: 'text-sm' };
    }
  };

  const sizeConfig = getSizeClasses();
  const variantStyle = getVariantStyle();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      disabled={disabled || loading}
      style={[variantStyle.container, { opacity: disabled ? 0.5 : 1 }]}
      className={`flex-row items-center justify-center ${sizeConfig.container} ${className}`}
    >
      {loading ? (
        <View className="mr-2">
          <OmSpinner size={18} />
        </View>
      ) : icon ? (
        <View className="mr-2">{icon}</View>
      ) : null}

      <Text
        style={{ color: variantStyle.textColor, fontWeight: variantStyle.weight }}
        className={sizeConfig.text}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};
