import React from 'react';
import { View, ViewProps } from 'react-native';
import { useAppTheme } from '@/store/useThemeStore';

export interface CardProps extends ViewProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'goldGlow' | 'primaryGlow';
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  className = '',
  style,
  ...rest
}) => {
  const theme = useAppTheme();

  const getBorderColor = () => {
    switch (variant) {
      case 'goldGlow':
        return theme.goldBright;
      case 'primaryGlow':
        return theme.primary;
      case 'elevated':
      case 'default':
      default:
        return theme.border;
    }
  };

  return (
    <View
      className={`rounded-2xl p-4 ${className}`}
      style={[
        {
          backgroundColor: theme.surface,
          borderColor: getBorderColor(),
          borderWidth: 1,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
};
