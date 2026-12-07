import React, { useEffect } from 'react';
import { View, Text, Linking } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAppTheme } from '@/store/useThemeStore';
import { OmSpinner } from '@/components/common/OmLoader';
import {
  completeGoogleAuthFromParams,
  parseOAuthCallbackParams,
} from '@/utils/googleOAuth';

/**
 * Handles Android/iOS OAuth redirect (`com.shashikanttripathi.bhakti:/oauthredirect`)
 * so Expo Router never shows "Unmatched Route" and Google Sign-In always completes.
 */
export default function OAuthRedirectScreen() {
  const theme = useAppTheme();
  const params = useLocalSearchParams<Record<string, string | string[]>>();

  useEffect(() => {
    let active = true;

    const finishAuth = async () => {
      try {
        const flatParams: Record<string, string> = {};
        for (const [key, val] of Object.entries(params)) {
          if (typeof val === 'string') {
            flatParams[key] = val;
          } else if (Array.isArray(val) && typeof val[0] === 'string') {
            flatParams[key] = val[0];
          }
        }

        if (flatParams.code || flatParams.access_token || flatParams.error) {
          await completeGoogleAuthFromParams(flatParams);
        } else {
          const initialUrl = await Linking.getInitialURL();
          if (initialUrl) {
            await completeGoogleAuthFromParams(parseOAuthCallbackParams(initialUrl));
          }
        }
      } catch {
        // Fallback cleanly to Home screen
      } finally {
        if (active) {
          router.replace('/');
        }
      }
    };

    void finishAuth();

    return () => {
      active = false;
    };
  }, [params]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.background,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
      }}
    >
      <OmSpinner size={44} />
      <Text
        style={{
          color: theme.textPrimary,
          fontSize: 16,
          fontWeight: '700',
          marginTop: 16,
          textAlign: 'center',
        }}
      >
        Google अकाउंट से जुड़ रहे हैं...
      </Text>
      <Text
        style={{
          color: theme.textMuted,
          fontSize: 12,
          marginTop: 6,
          textAlign: 'center',
        }}
      >
        कृपया कुछ क्षण प्रतीक्षा करें
      </Text>
    </View>
  );
}
