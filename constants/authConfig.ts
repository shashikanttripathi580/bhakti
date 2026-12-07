import { Platform } from 'react-native';

const DEFAULT_ANDROID_CLIENT_ID =
  '504976396167-suu8dqedgpddidniloie5rspqutp6huo.apps.googleusercontent.com';
const DEFAULT_WEB_CLIENT_ID =
  '504976396167-ne5um2sbv8eso1l3ktm7d72v71b5pn94.apps.googleusercontent.com';

export const GOOGLE_AUTH_CONFIG = {
  androidClientId:
    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID?.trim() || DEFAULT_ANDROID_CLIENT_ID,
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() || '',
  webClientId:
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() || DEFAULT_WEB_CLIENT_ID,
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
