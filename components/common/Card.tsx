import React from 'react';
import { View, ViewProps } from 'react-native';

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
  const getVariantClass = () => {
    switch (variant) {
      case 'elevated':
        return 'bg-surface-dark border border-neutral-800';
      case 'goldGlow':
        return 'bg-surface-dark border border-amber-400';
      case 'primaryGlow':
        return 'bg-surface-dark border border-[#FF7F50]';
      case 'default':
      default:
        return 'bg-surface-dark border border-neutral-800';
    }
  };

  return (
    <View
      className={`rounded-2xl p-4 ${getVariantClass()} ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </View>
  );
};
