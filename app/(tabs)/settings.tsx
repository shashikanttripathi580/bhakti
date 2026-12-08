import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { Header } from '@/components/common/Header';
import { SocialLinksRow } from '@/components/common/SocialLinksRow';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { ADMIN_ALLOWED_EMAIL, ADMIN_PANEL_URL } from '@/constants/catalogConfig';
import { ThemePreference } from '@/constants/theme';
import { useAudioStore } from '@/store/useAudioStore';
import { useAppTheme, useThemeStore } from '@/store/useThemeStore';
import { useUserStore } from '@/store/useUserStore';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Updates from 'expo-updates';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Image, Linking, ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const THEME_OPTIONS: {
  id: ThemePreference;
  label: string;
  hindi: string;
  icon: 'moon' | 'sunny' | 'phone-portrait-outline';
}[] = [
    { id: 'dark', label: 'Dark', hindi: 'रात्रि', icon: 'moon' },
    { id: 'light', label: 'Light', hindi: 'प्रभात', icon: 'sunny' },
    { id: 'system', label: 'Auto', hindi: 'सिस्टम', icon: 'phone-portrait-outline' },
  ];

export default function SettingsScreen() {
  const { currentTrack, isPlaying, isLooping, setIsLooping, resetTrack } = useAudioStore();
  const { user, updateDisplayName, signOut } = useUserStore();
  const theme = useAppTheme();
  const setThemePreference = useThemeStore((state) => state.setThemePreference);
  const [backgroundAudioEnabled, setBackgroundAudioEnabled] = useState<boolean>(true);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(true);
  const [highQualityAudio, setHighQualityAudio] = useState<boolean>(true);
  const [editingName, setEditingName] = useState<boolean>(false);
  const [draftName, setDraftName] = useState<string>('');

  const handleToggleHaptics = (val: boolean) => {
    setHapticsEnabled(val);
    if (val) {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {
        // Fallback
      }
    }
  };

  const handleToggleBackground = (val: boolean) => {
    if (hapticsEnabled) {
      try {
        Haptics.selectionAsync();
      } catch {
        // Fallback
      }
    }
    setBackgroundAudioEnabled(val);
  };

  const handleSelectTheme = (pref: ThemePreference) => {
    if (hapticsEnabled) {
      try {
        Haptics.selectionAsync();
      } catch { }
    }
    setThemePreference(pref);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <Header title="Settings" subtitle="Preferences & Devotional Configuration" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1 px-4 py-6"
        contentContainerStyle={{ paddingBottom: currentTrack ? 100 : 36 }}
      >
        {/* Bhakt Account & Profile Section */}
        <View className="mb-6">
          <Text style={{ color: theme.gold }} className="text-xs font-bold uppercase tracking-widest mb-3">
            Bhakt Profile
          </Text>

          <View
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="p-4 rounded-xl"
          >
            <View className="flex-row items-center">
              {user?.photoUrl ? (
                <Image
                  source={{ uri: user.photoUrl }}
                  style={{ borderColor: theme.goldBright, borderWidth: 1 }}
                  className="w-12 h-12 rounded-full mr-3"
                />
              ) : (
                <View
                  style={{
                    backgroundColor: theme.omBadgeBg,
                    borderColor: theme.goldBright,
                    borderWidth: 1.5,
                  }}
                  className="w-12 h-12 rounded-full items-center justify-center mr-3"
                >
                  <Text style={{ color: theme.gold }} className="text-lg font-bold">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'ॐ'}
                  </Text>
                </View>
              )}

              <View className="flex-1 mr-2">
                <Text style={{ color: theme.textPrimary }} className="font-bold text-base" numberOfLines={1}>
                  {user?.name ?? 'Guest Bhakt'}
                </Text>
                <Text style={{ color: theme.textMuted }} className="text-xs mt-0.5" numberOfLines={1}>
                  {user?.authProvider === 'google'
                    ? user.email || 'Signed in with Google'
                    : user
                      ? 'Name Sign-In'
                      : 'Not signed in'}
                </Text>
              </View>

              {user ? (
                <TouchableOpacity
                  onPress={() => {
                    setDraftName(user.name);
                    setEditingName((prev) => !prev);
                  }}
                  style={{
                    backgroundColor: theme.surfaceSubtle,
                    borderColor: theme.border,
                    borderWidth: 1,
                  }}
                  className="px-3 py-1.5 rounded-lg"
                >
                  <Text style={{ color: theme.gold }} className="text-xs font-semibold">
                    {editingName ? 'Cancel' : 'Edit'}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {editingName ? (
              <View
                style={{ borderTopColor: theme.border, borderTopWidth: 1, gap: 8 }}
                className="flex-row items-center mt-3 pt-3"
              >
                <TextInput
                  value={draftName}
                  onChangeText={setDraftName}
                  placeholder="नया नाम लिखें..."
                  placeholderTextColor={theme.textSubtle}
                  maxLength={40}
                  style={{
                    backgroundColor: theme.inputBg,
                    color: theme.textPrimary,
                    borderColor: theme.border,
                    borderWidth: 1,
                  }}
                  className="flex-1 text-xs px-3 py-2.5 rounded-lg"
                />
                <TouchableOpacity
                  onPress={() => {
                    if (updateDisplayName(draftName)) {
                      setEditingName(false);
                    }
                  }}
                  style={{ backgroundColor: theme.primary }}
                  className="px-4 py-2.5 rounded-lg"
                >
                  <Text className="text-white text-xs font-bold">Save</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {user?.authProvider !== 'google' ? (
              <View
                style={{ borderTopColor: theme.border, borderTopWidth: 1 }}
                className="mt-3 pt-3"
              >
                <GoogleSignInButton label="Continue with Google" />
              </View>
            ) : null}

            {user ? (
              <TouchableOpacity
                onPress={() => {
                  try {
                    Haptics.selectionAsync();
                  } catch { }
                  setEditingName(false);
                  signOut();
                }}
                style={{
                  backgroundColor: theme.surfaceSubtle,
                  borderColor: theme.border,
                  borderWidth: 1,
                }}
                className="mt-3 flex-row items-center justify-center py-2 rounded-lg"
              >
                <Ionicons name="log-out-outline" size={14} color={theme.textMuted} style={{ marginRight: 6 }} />
                <Text style={{ color: theme.textSecondary }} className="text-xs font-medium">
                  Switch Account / Sign Out
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {user?.authProvider === 'google' &&
        user.email?.trim().toLowerCase() === ADMIN_ALLOWED_EMAIL ? (
          <View className="mb-6">
            <Text style={{ color: theme.gold }} className="text-xs font-bold uppercase tracking-widest mb-3">
              Admin Controls • एडमिन स्टूडियो
            </Text>
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={async () => {
                if (hapticsEnabled) {
                  try {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  } catch { }
                }
                try {
                  await WebBrowser.openBrowserAsync(ADMIN_PANEL_URL);
                } catch {
                  Linking.openURL(ADMIN_PANEL_URL).catch(() => { });
                }
              }}
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.goldBorder,
                borderWidth: 1,
              }}
              className="p-4 rounded-xl flex-row items-center justify-between"
            >
              <View className="flex-row items-center flex-1 mr-3">
                <View
                  style={{
                    backgroundColor: theme.goldSoft,
                    borderColor: theme.goldBorder,
                    borderWidth: 1,
                  }}
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                >
                  <Ionicons name="cloud-upload-outline" size={20} color={theme.gold} />
                </View>
                <View className="flex-1">
                  <Text style={{ color: theme.textPrimary }} className="font-bold text-sm">
                    Open Admin Studio
                  </Text>
                  <Text style={{ color: theme.textMuted }} className="text-xs mt-0.5">
                    Upload MP3 audio, deity photos &amp; lyrics live
                  </Text>
                </View>
              </View>
              <Ionicons name="open-outline" size={18} color={theme.gold} />
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Appearance & Theme Mode */}
        <View className="mb-6">
          <Text style={{ color: theme.gold }} className="text-xs font-bold uppercase tracking-widest mb-3">
            Appearance • थीम मोड
          </Text>

          <View
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="p-4 rounded-xl"
          >
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-1 mr-3">
                <Text style={{ color: theme.textPrimary }} className="font-medium text-sm">
                  App Theme (Light / Dark)
                </Text>
                <Text style={{ color: theme.textMuted }} className="text-xs mt-0.5">
                  {theme.preference === 'system'
                    ? `Following phone setting (${theme.isDark ? 'Dark' : 'Light'})`
                    : theme.isDark
                      ? 'Sacred Dark Mode active'
                      : 'Warm Chandan Light Mode active'}
                </Text>
              </View>
              <Ionicons
                name={theme.isDark ? 'moon' : 'sunny'}
                size={20}
                color={theme.gold}
              />
            </View>

            <View className="flex-row" style={{ gap: 8 }}>
              {THEME_OPTIONS.map((opt) => {
                const isSelected = theme.preference === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    activeOpacity={0.85}
                    onPress={() => handleSelectTheme(opt.id)}
                    style={{
                      flex: 1,
                      backgroundColor: isSelected ? theme.primarySoft : theme.surfaceSubtle,
                      borderColor: isSelected ? theme.primary : theme.border,
                      borderWidth: 1.2,
                    }}
                    className="py-2.5 px-2 rounded-xl items-center justify-center"
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`Select ${opt.label} theme`}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={16}
                      color={isSelected ? theme.primary : theme.textMuted}
                    />
                    <Text
                      style={{
                        color: isSelected ? theme.primary : theme.textPrimary,
                        fontWeight: isSelected ? '700' : '600',
                      }}
                      className="text-xs mt-1"
                    >
                      {opt.label}
                    </Text>
                    <Text style={{ color: theme.textMuted }} className="text-[10px]">
                      {opt.hindi}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Active Track Section if any */}
        {currentTrack ? (
          <View
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="mb-6 p-4 rounded-xl"
          >
            <Text style={{ color: theme.primary }} className="text-xs font-semibold uppercase tracking-wider mb-1">
              Currently Selected Track
            </Text>
            <Text style={{ color: theme.textPrimary }} className="font-bold text-base">
              {currentTrack.title}
            </Text>
            <Text style={{ color: theme.textMuted }} className="text-xs mt-0.5">
              Status: {isPlaying ? 'Playing' : 'Paused'}
            </Text>
            <TouchableOpacity
              onPress={() => resetTrack()}
              style={{
                backgroundColor: theme.surfaceSubtle,
                borderColor: theme.border,
                borderWidth: 1,
              }}
              className="mt-3 py-2 px-4 rounded-lg self-start"
            >
              <Text style={{ color: theme.textSecondary }} className="text-xs font-medium">
                Clear Current Track
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Audio & Streaming Settings */}
        <View className="mb-6">
          <Text style={{ color: theme.gold }} className="text-xs font-bold uppercase tracking-widest mb-3">
            Audio & Chanting Preferences
          </Text>

          <View
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="rounded-xl overflow-hidden"
          >
            {/* Background Streaming */}
            <View
              style={{ borderBottomColor: theme.borderSubtle, borderBottomWidth: 1 }}
              className="flex-row items-center justify-between p-4"
            >
              <View className="flex-1 mr-3">
                <Text style={{ color: theme.textPrimary }} className="font-medium text-sm">
                  Background Audio Chanting
                </Text>
                <Text style={{ color: theme.textMuted }} className="text-xs mt-0.5">
                  Keep mantras chanting even when screen is locked
                </Text>
              </View>
              <Switch
                value={backgroundAudioEnabled}
                onValueChange={handleToggleBackground}
                trackColor={{ false: theme.switchTrackOff, true: theme.primary }}
                thumbColor={theme.switchThumb}
              />
            </View>

            {/* Loop 108 Times */}
            <View
              style={{ borderBottomColor: theme.borderSubtle, borderBottomWidth: 1 }}
              className="flex-row items-center justify-between p-4"
            >
              <View className="flex-1 mr-3">
                <Text style={{ color: theme.textPrimary }} className="font-medium text-sm">
                  108x Continuous Japa Loop
                </Text>
                <Text style={{ color: theme.textMuted }} className="text-xs mt-0.5">
                  Repeat each mantra sacred 108 times
                </Text>
              </View>
              <Switch
                value={isLooping}
                onValueChange={(val) => {
                  if (hapticsEnabled) {
                    try {
                      Haptics.selectionAsync();
                    } catch { }
                  }
                  setIsLooping(val);
                }}
                trackColor={{ false: theme.switchTrackOff, true: theme.goldBright }}
                thumbColor={theme.switchThumb}
              />
            </View>

            {/* High Quality Audio */}
            <View className="flex-row items-center justify-between p-4">
              <View className="flex-1 mr-3">
                <Text style={{ color: theme.textPrimary }} className="font-medium text-sm">
                  HD Vedic Sound Quality
                </Text>
                <Text style={{ color: theme.textMuted }} className="text-xs mt-0.5">
                  High-resolution audio streaming for meditation
                </Text>
              </View>
              <Switch
                value={highQualityAudio}
                onValueChange={(val) => {
                  if (hapticsEnabled) {
                    try {
                      Haptics.selectionAsync();
                    } catch { }
                  }
                  setHighQualityAudio(val);
                }}
                trackColor={{ false: theme.switchTrackOff, true: theme.primary }}
                thumbColor={theme.switchThumb}
              />
            </View>
          </View>
        </View>

        {/* Sensory & Interaction */}
        <View className="mb-6">
          <Text style={{ color: theme.gold }} className="text-xs font-bold uppercase tracking-widest mb-3">
            Sensory Feedback
          </Text>

          <View
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="rounded-xl"
          >
            {/* Haptic Feedback */}
            <View className="flex-row items-center justify-between p-4">
              <View className="flex-1 mr-3">
                <Text style={{ color: theme.textPrimary }} className="font-medium text-sm">
                  Haptic Feedback
                </Text>
                <Text style={{ color: theme.textMuted }} className="text-xs mt-0.5">
                  Tactile response on prayer, bell, and button presses
                </Text>
              </View>
              <Switch
                value={hapticsEnabled}
                onValueChange={handleToggleHaptics}
                trackColor={{ false: theme.switchTrackOff, true: theme.primary }}
                thumbColor={theme.switchThumb}
              />
            </View>
          </View>
        </View>

        {/* Devotional Palette Info */}
        <View className="mb-6">
          <Text style={{ color: theme.gold }} className="text-xs font-bold uppercase tracking-widest mb-3">
            Devotional Color Palette ({theme.isDark ? 'Dark' : 'Light'})
          </Text>

          <View
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
              gap: 10,
            }}
            className="rounded-xl p-4"
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View
                  style={{ backgroundColor: theme.primary, borderColor: theme.border, borderWidth: 1 }}
                  className="w-5 h-5 rounded-full mr-3"
                />
                <Text style={{ color: theme.textSecondary }} className="text-xs font-medium">
                  Primary (Saffron / Bhagwa)
                </Text>
              </View>
              <Text style={{ color: theme.textMuted }} className="font-mono text-xs">{theme.primary}</Text>
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View
                  style={{ backgroundColor: theme.gold, borderColor: theme.border, borderWidth: 1 }}
                  className="w-5 h-5 rounded-full mr-3"
                />
                <Text style={{ color: theme.textSecondary }} className="text-xs font-medium">
                  Accent Gold
                </Text>
              </View>
              <Text style={{ color: theme.textMuted }} className="font-mono text-xs">{theme.gold}</Text>
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View
                  style={{ backgroundColor: theme.background, borderColor: theme.border, borderWidth: 1 }}
                  className="w-5 h-5 rounded-full mr-3"
                />
                <Text style={{ color: theme.textSecondary }} className="text-xs font-medium">
                  {theme.isDark ? 'Background Dark' : 'Background Chandan'}
                </Text>
              </View>
              <Text style={{ color: theme.textMuted }} className="font-mono text-xs">{theme.background}</Text>
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View
                  style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1 }}
                  className="w-5 h-5 rounded-full mr-3"
                />
                <Text style={{ color: theme.textSecondary }} className="text-xs font-medium">
                  {theme.isDark ? 'Surface Dark' : 'Surface Ivory'}
                </Text>
              </View>
              <Text style={{ color: theme.textMuted }} className="font-mono text-xs">{theme.surface}</Text>
            </View>
          </View>
        </View>

        {/* Social Channels */}
        <View className="mb-6">
          <Text style={{ color: theme.gold }} className="text-xs font-bold uppercase tracking-widest mb-3">
            Connect With Us
          </Text>
          <SocialLinksRow variant="cards" />
        </View>

        {/* App Updates (Automatic OTA) */}
        <View className="mb-6">
          <Text style={{ color: theme.gold }} className="text-xs font-bold uppercase tracking-widest mb-3">
            App Updates
          </Text>

          <View
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="rounded-xl p-4"
          >
            <View className="flex-row items-center justify-between mb-2">
              <Text style={{ color: theme.textMuted }} className="text-xs">Auto-Updates</Text>
              <View className="flex-row items-center">
                <View style={{ backgroundColor: theme.successText }} className="w-2 h-2 rounded-full mr-1.5" />
                <Text style={{ color: theme.successText }} className="font-semibold text-xs">Active</Text>
              </View>
            </View>
            <View className="flex-row items-center justify-between mb-2">
              <Text style={{ color: theme.textMuted }} className="text-xs">Channel</Text>
              <Text style={{ color: theme.textSecondary }} className="font-mono text-xs">
                {Updates.channel ?? (__DEV__ ? 'development' : 'production')}
              </Text>
            </View>
            <View className="flex-row items-center justify-between mb-2.5">
              <Text style={{ color: theme.textMuted }} className="text-xs">Runtime Version</Text>
              <Text style={{ color: theme.textSecondary }} className="font-mono text-xs">
                {Updates.runtimeVersion ?? '1.0.0'}
              </Text>
            </View>
            <Text style={{ color: theme.textMuted }} className="text-[11px] leading-relaxed">
              Updates download and apply automatically in the background whenever a new version is published.
            </Text>
          </View>
        </View>

        {/* Shanti Mantra Footer */}
        <View
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
          }}
          className="rounded-xl p-4 items-center my-3"
        >
          <Text style={{ color: theme.gold }} className="font-serif text-sm text-center leading-relaxed">
            ॐ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः।{'\n'}
            सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत्॥
          </Text>
          <Text style={{ color: theme.textPrimary }} className="font-bold text-sm mt-2 text-center leading-tight">
            Nirakaar{'\n'}
            <Text style={{ color: theme.gold }} className="text-xs font-semibold">Bhaktimay • v1.0.0</Text>
          </Text>
        </View>
      </ScrollView>

      {/* Persistent MiniPlayer above the bottom tab bar */}
      <MiniPlayer />
    </SafeAreaView>
  );
}
