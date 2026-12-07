import React, { useState } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  Alert,
  ActivityIndicator,
  Platform,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { getActivePlatformGoogleClientId } from '@/constants/authConfig';
import {
  completeGoogleAuthFromParams,
  createGooglePkceSession,
  getPendingGoogleAuthSession,
  parseOAuthCallbackParams,
  setPendingGoogleAuthSession,
} from '@/utils/googleOAuth';

try {
  WebBrowser.maybeCompleteAuthSession();
} catch {
  // Safe no-op if browser session completion is unavailable
}

const GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const ANDROID_REDIRECT_URI = 'com.shashikanttripathi.bhakti:/oauthredirect';

export interface GoogleSignInButtonProps {
  label?: string;
  onSuccess?: () => void;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  label = 'Continue with Google',
  onSuccess,
}) => {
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
    let urlSub: { remove: () => void } | null = null;
    let capturedCallbackUrl: string | null = null;
    let resolveCapturedUrl: ((url: string) => void) | null = null;

    try {
      const isWeb = Platform.OS === 'web';
      const redirectUri = isWeb
        ? typeof window !== 'undefined'
          ? window.location.origin
          : ''
        : ANDROID_REDIRECT_URI;

      const { state, codeVerifier, codeChallenge } = createGooglePkceSession();

      setPendingGoogleAuthSession({
        clientId,
        redirectUri,
        state,
        codeVerifier,
        createdAt: Date.now(),
        completed: false,
      });

      if (!isWeb) {
        urlSub = Linking.addEventListener('url', (event) => {
          if (event?.url && event.url.includes('oauthredirect')) {
            capturedCallbackUrl = event.url;
            resolveCapturedUrl?.(event.url);
          }
        });
      }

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

      let callbackUrl: string | null =
        result.type === 'success' && 'url' in result && result.url
          ? result.url
          : capturedCallbackUrl;

      // On Android, AppState can turn active slightly before the Linking 'url' event arrives
      if (!callbackUrl && !isWeb && !getPendingGoogleAuthSession()?.completed) {
        const waitedUrl = await Promise.race<string | null>([
          new Promise<string>((resolve) => {
            resolveCapturedUrl = resolve;
          }),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
        ]);
        callbackUrl = waitedUrl ?? capturedCallbackUrl;
      }

      if (!callbackUrl) {
        return;
      }

      const outcome = await completeGoogleAuthFromParams(parseOAuthCallbackParams(callbackUrl));
      if (outcome.status === 'success') {
        onSuccess?.();
      } else if (outcome.status === 'cancelled' && outcome.error) {
        Alert.alert('Google Sign-In Error', outcome.error);
      }
    } catch (err) {
      const detail = err instanceof Error && err.message ? `\n(${err.message})` : '';
      Alert.alert(
        'Google Sign-In Error',
        `Google से जुड़ने में समस्या आई। कृपया पुनः प्रयास करें या ऊपर अपना नाम लिखें।${detail}`
      );
    } finally {
      urlSub?.remove();
      resolveCapturedUrl = null;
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
