import React, { useState } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { getActivePlatformGoogleClientId } from '@/constants/authConfig';
import { useUserStore } from '@/store/useUserStore';

try {
  WebBrowser.maybeCompleteAuthSession();
} catch {
  // Safe no-op if browser session completion is unavailable
}

const GOOGLE_DISCOVERY = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
  userInfoEndpoint: 'https://openidconnect.googleapis.com/v1/userinfo',
};

export interface GoogleSignInButtonProps {
  label?: string;
  onSuccess?: () => void;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  label = 'Continue with Google',
  onSuccess,
}) => {
  const { signInWithGoogleUser } = useUserStore();
  const [isLoading, setIsLoading] = useState(false);

  const handlePress = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}

    const clientId = getActivePlatformGoogleClientId();
    if (!clientId) {
      Alert.alert(
        'Google Sign-In Setup Needed',
        'Google OAuth Client ID is not configured for this platform. You can sign in with your name above.'
      );
      return;
    }

    let AuthSession: typeof import('expo-auth-session') | null = null;
    try {
      AuthSession = require('expo-auth-session') as typeof import('expo-auth-session');
    } catch {
      AuthSession = null;
    }

    if (!AuthSession) {
      Alert.alert(
        'Update Required',
        'Google Sign-In requires the latest Android APK build. Please enter your name above to continue.'
      );
      return;
    }

    setIsLoading(true);
    try {
      const redirectUri = AuthSession.makeRedirectUri({
        native: 'com.shashikanttripathi.bhakti:/oauthredirect',
      });

      const useImplicitWeb = Platform.OS === 'web';
      const request = new AuthSession.AuthRequest({
        clientId,
        redirectUri,
        scopes: [
          'openid',
          'https://www.googleapis.com/auth/userinfo.profile',
          'https://www.googleapis.com/auth/userinfo.email',
        ],
        responseType: useImplicitWeb
          ? AuthSession.ResponseType.Token
          : AuthSession.ResponseType.Code,
        usePKCE: !useImplicitWeb,
      });

      const result = await request.promptAsync(GOOGLE_DISCOVERY);
      if (result.type !== 'success') {
        if (result.type === 'error') {
          Alert.alert('Google Sign-In Failed', 'कृपया पुनः प्रयास करें या ऊपर अपना नाम लिखें।');
        }
        return;
      }

      let accessToken = result.authentication?.accessToken || result.params?.access_token;
      if (!accessToken && result.params?.code) {
        const tokenResponse = await AuthSession.exchangeCodeAsync(
          {
            clientId,
            redirectUri,
            code: result.params.code,
            extraParams: {
              code_verifier: request.codeVerifier || '',
            },
          },
          GOOGLE_DISCOVERY
        );
        accessToken = tokenResponse.accessToken;
      }

      if (!accessToken) {
        Alert.alert('Google Sign-In', 'टोकन प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।');
        return;
      }

      const res = await fetch(GOOGLE_DISCOVERY.userInfoEndpoint, {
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

      signInWithGoogleUser({
        name: profile.name || profile.email || 'Bhakt',
        email: profile.email,
        photoUrl: profile.picture,
      });
      onSuccess?.();
    } catch {
      Alert.alert(
        'Google Sign-In Error',
        'Google से जुड़ने में समस्या आई। कृपया पुनः प्रयास करें या ऊपर अपना नाम लिखें।'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={isLoading}
      onPress={() => void handlePress()}
      style={{
        width: '100%',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 16,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E5E5E5',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: isLoading ? 0.75 : 1,
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color="#121212" />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="logo-google" size={18} color="#DB4437" style={{ marginRight: 10 }} />
          <Text style={{ color: '#121212', fontSize: 14, fontWeight: '700' }}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};
