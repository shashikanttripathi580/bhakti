import React, { useEffect, useMemo, useState } from 'react';
import { TouchableOpacity, Text, View, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { GOOGLE_AUTH_CONFIG, isGoogleAuthConfigured } from '@/constants/authConfig';
import { useUserStore } from '@/store/useUserStore';

try {
  WebBrowser.maybeCompleteAuthSession();
} catch {
  // Safe no-op in environments without WebBrowser completion support
}

type GoogleProviderModule = typeof import('expo-auth-session/providers/google');

function loadGoogleProviderSafely(): GoogleProviderModule | null {
  try {
    return require('expo-auth-session/providers/google') as GoogleProviderModule;
  } catch {
    return null;
  }
}

export interface GoogleSignInButtonProps {
  label?: string;
  onSuccess?: () => void;
}

const ConfiguredGoogleButton: React.FC<{
  provider: GoogleProviderModule;
  label: string;
  onSuccess?: () => void;
}> = ({ provider, label, onSuccess }) => {
  const { signInWithGoogleUser } = useUserStore();
  const [isExchanging, setIsExchanging] = useState(false);

  const [request, response, promptAsync] = provider.useAuthRequest({
    androidClientId: GOOGLE_AUTH_CONFIG.androidClientId || undefined,
    iosClientId: GOOGLE_AUTH_CONFIG.iosClientId || undefined,
    webClientId: GOOGLE_AUTH_CONFIG.webClientId || undefined,
  });

  useEffect(() => {
    let active = true;

    async function resolveGoogleProfile() {
      if (response?.type !== 'success') {
        if (response?.type === 'error') {
          Alert.alert('Google Sign-In Failed', 'कृपया पुनः प्रयास करें या नाम से लॉगिन करें।');
        }
        return;
      }

      const accessToken = response.authentication?.accessToken || response.params?.access_token;
      if (!accessToken) {
        return;
      }

      setIsExchanging(true);
      try {
        const res = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!res.ok) {
          throw new Error(`Profile request failed (${res.status})`);
        }
        const profile = (await res.json()) as {
          name?: string;
          email?: string;
          picture?: string;
        };
        if (!active) return;
        signInWithGoogleUser({
          name: profile.name || profile.email || 'Bhakt',
          email: profile.email,
          photoUrl: profile.picture,
        });
        onSuccess?.();
      } catch {
        if (active) {
          Alert.alert('Google Profile Error', 'Google जानकारी लोड नहीं हो सकी। कृपया पुनः प्रयास करें।');
        }
      } finally {
        if (active) setIsExchanging(false);
      }
    }

    void resolveGoogleProfile();
    return () => {
      active = false;
    };
  }, [response, signInWithGoogleUser, onSuccess]);

  const handlePress = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    await promptAsync();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={!request || isExchanging}
      onPress={() => void handlePress()}
      className="w-full py-3.5 px-4 rounded-2xl bg-white flex-row items-center justify-center"
      style={{
        opacity: !request || isExchanging ? 0.7 : 1,
        borderWidth: 1,
        borderColor: '#E5E5E5',
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {isExchanging ? (
        <ActivityIndicator size="small" color="#121212" />
      ) : (
        <>
          <Ionicons name="logo-google" size={18} color="#DB4437" style={{ marginRight: 10 }} />
          <Text className="text-[#121212] text-sm font-bold">{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  label = 'Continue with Google',
  onSuccess,
}) => {
  const provider = useMemo(() => loadGoogleProviderSafely(), []);
  const configured = isGoogleAuthConfigured();

  if (configured && provider) {
    return <ConfiguredGoogleButton provider={provider} label={label} onSuccess={onSuccess} />;
  }

  const handleUnconfiguredPress = () => {
    try {
      Haptics.selectionAsync();
    } catch {}

    Alert.alert(
      'Google Sign-In Setup Needed',
      !provider
        ? 'Google Sign-In native module ke liye naya Android APK build aur Google OAuth Client ID (EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID) zaroori hai. Abhi aap upar apna naam likh kar shuru kar sakte hain!'
        : 'Google Sign-In activate karne ke liye .env / EAS me EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID set karein. Abhi aap upar apna naam daal kar shuru kar sakte hain!'
    );
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={handleUnconfiguredPress}
      className="w-full py-3.5 px-4 rounded-2xl bg-[#1A1A1A] flex-row items-center justify-center"
      style={{
        borderWidth: 1,
        borderColor: '#333333',
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 12,
          backgroundColor: '#FFFFFF',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 10,
        }}
      >
        <Ionicons name="logo-google" size={14} color="#DB4437" />
      </View>
      <Text className="text-white text-sm font-semibold">{label}</Text>
    </TouchableOpacity>
  );
};
