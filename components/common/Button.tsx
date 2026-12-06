import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, GestureResponderEvent, View } from 'react-native';
import * as Haptics from 'expo-haptics';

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

  const getVariantContainerClass = () => {
    switch (variant) {
      case 'primary':
        return 'bg-primary';
      case 'gold':
        return 'bg-accent-gold';
      case 'secondary':
        return 'bg-surface-dark border border-neutral-800';
      case 'outline':
        return 'bg-transparent border border-primary';
      case 'ghost':
        return 'bg-transparent';
      default:
        return 'bg-primary';
    }
  };

  const getVariantTextClass = () => {
    switch (variant) {
      case 'primary':
        return 'text-white font-semibold';
      case 'gold':
        return 'text-neutral-950 font-bold';
      case 'secondary':
        return 'text-neutral-200 font-medium';
      case 'outline':
        return 'text-primary font-semibold';
      case 'ghost':
        return 'text-neutral-300 font-medium';
      default:
        return 'text-white font-semibold';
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

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      disabled={disabled || loading}
      style={{ opacity: disabled ? 0.5 : 1 }}
      className={`flex-row items-center justify-center ${sizeConfig.container} ${getVariantContainerClass()} ${className}`}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'gold' ? '#121212' : '#FFFFFF'}
          className="mr-2"
        />
      ) : icon ? (
        <View className="mr-2">{icon}</View>
      ) : null}

      <Text className={`${sizeConfig.text} ${getVariantTextClass()}`}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};
