import React from 'react';
import { Image, View } from 'react-native';

const NIRAKAAR_LOGO = require('@/assets/images/icon.png');

export interface NirakaarLogoBadgeProps {
  size?: number;
  top?: number;
  left?: number;
}

export const NirakaarLogoBadge: React.FC<NirakaarLogoBadgeProps> = ({
  size = 26,
  top = 6,
  left = 6,
}) => {
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top,
        left,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#FFFFFF',
        borderColor: 'rgba(255, 215, 0, 0.75)',
        borderWidth: 1.2,
        padding: 1.5,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 2,
      }}
      className="items-center justify-center"
    >
      <Image
        source={NIRAKAAR_LOGO}
        style={{ width: '100%', height: '100%', borderRadius: size / 2 }}
        resizeMode="contain"
      />
    </View>
  );
};
