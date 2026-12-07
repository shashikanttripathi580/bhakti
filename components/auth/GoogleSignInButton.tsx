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
import { createGooglePkceSession, parseOAuthCallbackParams } from '@/utils/googleOAuth';

try {
  WebBrowser.maybeCompleteAuthSession();
} catch {
  // Safe no-op if browser session completion is unavailable
}

const GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_ENDPOINT = 'https://openidconnect.googleapis.com/v1/userinfo';
const ANDROID_REDIRECT_URI = 'com.shashikanttripathi.bhakti:/oauthredirect';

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

    setIsLoading(true);
    try {
      const isWeb = Platform.OS === 'web';
      const redirectUri = isWeb
        ? typeof window !== 'undefined'
          ? window.location.origin
          : ''
        : ANDROID_REDIRECT_URI;

      const { state, codeVerifier, codeChallenge } = createGooglePkceSession();

      const authParams = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: isWeb ? 'token' : 'code',
        scope:
          'openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
        state,
        prompt: 'select_account',
      });

      if (!isWeb) {
        authParams.append('code_challenge', codeChallenge);
        authParams.append('code_challenge_method', 'S256');
      }

      const authUrl = `${GOOGLE_AUTH_ENDPOINT}?${authParams.toString()}`;
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

      if (result.type !== 'success' || !('url' in result) || !result.url) {
        return;
      }

      const callbackParams = parseOAuthCallbackParams(result.url);

      if (callbackParams.error) {
        Alert.alert(
          'Google Sign-In Failed',
          callbackParams.error_description ||
            callbackParams.error ||
            'कृपया पुनः प्रयास करें या ऊपर अपना नाम लिखें।'
        );
        return;
      }

      if (callbackParams.state && callbackParams.state !== state) {
        Alert.alert('Google Sign-In Error', 'Security verification mismatch. Please try again.');
        return;
      }

      let accessToken = callbackParams.access_token;
      if (!accessToken && callbackParams.code) {
        const bodyParams = new URLSearchParams({
          client_id: clientId,
          code: callbackParams.code,
          code_verifier: codeVerifier,
          grant_type: 'authorization_code',
          redirect_uri: redirectUri,
        });

        const tokenRes = await fetch(GOOGLE_TOKEN_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: bodyParams.toString(),
        });

        const tokenJson = (await tokenRes.json()) as {
          access_token?: string;
          error?: string;
          error_description?: string;
        };

        if (!tokenRes.ok || !tokenJson.access_token) {
          throw new Error(
            tokenJson.error_description || tokenJson.error || `Token exchange failed (${tokenRes.status})`
          );
        }

        accessToken = tokenJson.access_token;
      }

      if (!accessToken) {
        Alert.alert('Google Sign-In', 'टोकन प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।');
        return;
      }

      const userRes = await fetch(GOOGLE_USERINFO_ENDPOINT, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!userRes.ok) {
        throw new Error(`Profile request failed (${userRes.status})`);
      }

      const profile = (await userRes.json()) as {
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
    } catch (err) {
      const detail = err instanceof Error && err.message ? `\n(${err.message})` : '';
      Alert.alert(
        'Google Sign-In Error',
        `Google से जुड़ने में समस्या आई। कृपया पुनः प्रयास करें या ऊपर अपना नाम लिखें।${detail}`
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
