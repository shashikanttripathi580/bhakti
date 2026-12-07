import { Platform } from 'react-native';

export const GOOGLE_AUTH_CONFIG = {
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID?.trim() || '',
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() || '',
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() || '',
};

export function getActivePlatformGoogleClientId(): string {
  if (Platform.OS === 'android') {
    return GOOGLE_AUTH_CONFIG.androidClientId;
  }
  if (Platform.OS === 'ios') {
    return GOOGLE_AUTH_CONFIG.iosClientId;
  }
  return GOOGLE_AUTH_CONFIG.webClientId;
}

export function isGoogleAuthConfigured(): boolean {
  return getActivePlatformGoogleClientId().length > 0;
}
