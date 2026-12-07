import React, { useState } from 'react';
import { View, Text, ScrollView, Switch, TouchableOpacity, Image, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/common/Header';
import { SocialLinksRow } from '@/components/common/SocialLinksRow';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { useAudioStore } from '@/store/useAudioStore';
import { useUserStore } from '@/store/useUserStore';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import * as Haptics from 'expo-haptics';
import * as Updates from 'expo-updates';

export default function SettingsScreen() {
  const { currentTrack, isPlaying, isLooping, setIsLooping, resetTrack } = useAudioStore();
  const { user, updateDisplayName, signOut } = useUserStore();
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

  return (
    <SafeAreaView className="flex-1 bg-[#121212]" edges={['top']}>
      <Header title="Settings" subtitle="Preferences & Devotional Configuration" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1 px-4 py-6"
        contentContainerStyle={{ paddingBottom: currentTrack ? 100 : 36 }}
      >
        {/* Bhakt Account & Profile Section */}
        <View className="mb-6">
          <Text className="text-[#FFD700] text-xs font-bold uppercase tracking-widest mb-3">
            Bhakt Profile
          </Text>

          <View className="p-4 rounded-xl bg-[#1E1E1E] border border-neutral-800">
            <View className="flex-row items-center">
              {user?.photoUrl ? (
                <Image
                  source={{ uri: user.photoUrl }}
                  className="w-12 h-12 rounded-full border border-[#FFD700] mr-3"
                />
              ) : (
                <View
                  style={{
                    backgroundColor: '#1E1410',
                    borderColor: '#FFD700',
                    borderWidth: 1.5,
                  }}
                  className="w-12 h-12 rounded-full items-center justify-center mr-3"
                >
                  <Text className="text-[#FFD700] text-lg font-bold">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'ॐ'}
                  </Text>
                </View>
              )}

              <View className="flex-1 mr-2">
                <Text className="text-white font-bold text-base" numberOfLines={1}>
                  {user?.name ?? 'Guest Bhakt'}
                </Text>
                <Text className="text-neutral-400 text-xs mt-0.5" numberOfLines={1}>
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
                  className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700"
                >
                  <Text className="text-[#FFD700] text-xs font-semibold">
                    {editingName ? 'Cancel' : 'Edit'}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {editingName ? (
              <View className="flex-row items-center mt-3 pt-3 border-t border-neutral-800" style={{ gap: 8 }}>
                <TextInput
                  value={draftName}
                  onChangeText={setDraftName}
                  placeholder="नया नाम लिखें..."
                  placeholderTextColor="#737373"
                  maxLength={40}
                  className="flex-1 bg-[#121212] text-white text-xs px-3 py-2.5 rounded-lg border border-neutral-700"
                />
                <TouchableOpacity
                  onPress={() => {
                    if (updateDisplayName(draftName)) {
                      setEditingName(false);
                    }
                  }}
                  className="bg-[#FF7F50] px-4 py-2.5 rounded-lg"
                >
                  <Text className="text-white text-xs font-bold">Save</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {user?.authProvider !== 'google' ? (
              <View className="mt-3 pt-3 border-t border-neutral-800">
                <GoogleSignInButton label="Continue with Google" />
              </View>
            ) : null}

            {user ? (
              <TouchableOpacity
                onPress={() => {
                  try {
                    Haptics.selectionAsync();
                  } catch {}
                  setEditingName(false);
                  signOut();
                }}
                className="mt-3 flex-row items-center justify-center py-2 rounded-lg bg-neutral-900 border border-neutral-800"
              >
                <Ionicons name="log-out-outline" size={14} color="#A3A3A3" style={{ marginRight: 6 }} />
                <Text className="text-neutral-300 text-xs font-medium">Switch Account / Sign Out</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Active Track Section if any */}
        {currentTrack ? (
          <View className="mb-6 p-4 rounded-xl bg-[#1E1E1E] border border-neutral-800">
            <Text className="text-[#FF7F50] text-xs font-semibold uppercase tracking-wider mb-1">
              Currently Selected Track
            </Text>
            <Text className="text-white font-bold text-base">{currentTrack.title}</Text>
            <Text className="text-neutral-400 text-xs mt-0.5">
              Status: {isPlaying ? 'Playing' : 'Paused'}
            </Text>
            <TouchableOpacity
              onPress={() => resetTrack()}
              className="mt-3 bg-neutral-900 border border-neutral-700 py-2 px-4 rounded-lg self-start"
            >
              <Text className="text-neutral-300 text-xs font-medium">Clear Current Track</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Audio & Streaming Settings */}
        <View className="mb-6">
          <Text className="text-[#FFD700] text-xs font-bold uppercase tracking-widest mb-3">
            Audio & Chanting Preferences
          </Text>

          <View className="bg-[#1E1E1E] rounded-xl border border-neutral-800 divide-y divide-neutral-800">
            {/* Background Streaming */}
            <View className="flex-row items-center justify-between p-4">
              <View className="flex-1 mr-3">
                <Text className="text-white font-medium text-sm">
                  Background Audio Chanting
                </Text>
                <Text className="text-neutral-400 text-xs mt-0.5">
                  Keep mantras chanting even when screen is locked
                </Text>
              </View>
              <Switch
                value={backgroundAudioEnabled}
                onValueChange={handleToggleBackground}
                trackColor={{ false: '#333333', true: '#FF7F50' }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Loop 108 Times */}
            <View className="flex-row items-center justify-between p-4">
              <View className="flex-1 mr-3">
                <Text className="text-white font-medium text-sm">
                  108x Continuous Japa Loop
                </Text>
                <Text className="text-neutral-400 text-xs mt-0.5">
                  Repeat each mantra sacred 108 times
                </Text>
              </View>
              <Switch
                value={isLooping}
                onValueChange={(val) => {
                  if (hapticsEnabled) {
                    try {
                      Haptics.selectionAsync();
                    } catch {}
                  }
                  setIsLooping(val);
                }}
                trackColor={{ false: '#333333', true: '#FFD700' }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* High Quality Audio */}
            <View className="flex-row items-center justify-between p-4">
              <View className="flex-1 mr-3">
                <Text className="text-white font-medium text-sm">
                  HD Vedic Sound Quality
                </Text>
                <Text className="text-neutral-400 text-xs mt-0.5">
                  High-resolution audio streaming for meditation
                </Text>
              </View>
              <Switch
                value={highQualityAudio}
                onValueChange={(val) => {
                  if (hapticsEnabled) {
                    try {
                      Haptics.selectionAsync();
                    } catch {}
                  }
                  setHighQualityAudio(val);
                }}
                trackColor={{ false: '#333333', true: '#FF7F50' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* Sensory & Interaction */}
        <View className="mb-6">
          <Text className="text-[#FFD700] text-xs font-bold uppercase tracking-widest mb-3">
            Sensory Feedback
          </Text>

          <View className="bg-[#1E1E1E] rounded-xl border border-neutral-800 divide-y divide-neutral-800">
            {/* Haptic Feedback */}
            <View className="flex-row items-center justify-between p-4">
              <View className="flex-1 mr-3">
                <Text className="text-white font-medium text-sm">
                  Haptic Feedback
                </Text>
                <Text className="text-neutral-400 text-xs mt-0.5">
                  Tactile response on prayer, bell, and button presses
                </Text>
              </View>
              <Switch
                value={hapticsEnabled}
                onValueChange={handleToggleHaptics}
                trackColor={{ false: '#333333', true: '#FF7F50' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* Devotional Palette Info */}
        <View className="mb-6">
          <Text className="text-[#FFD700] text-xs font-bold uppercase tracking-widest mb-3">
            Devotional Color Palette
          </Text>

          <View className="bg-[#1E1E1E] rounded-xl border border-neutral-800 p-4 space-y-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className="w-5 h-5 rounded-full bg-[#FF7F50] mr-3 border border-neutral-600" />
                <Text className="text-neutral-200 text-xs font-medium">
                  Primary (Saffron / Bhagwa)
                </Text>
              </View>
              <Text className="text-neutral-400 font-mono text-xs">#FF7F50</Text>
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className="w-5 h-5 rounded-full bg-[#FFD700] mr-3 border border-neutral-600" />
                <Text className="text-neutral-200 text-xs font-medium">
                  Accent Gold
                </Text>
              </View>
              <Text className="text-neutral-400 font-mono text-xs">#FFD700</Text>
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className="w-5 h-5 rounded-full bg-[#121212] mr-3 border border-neutral-700" />
                <Text className="text-neutral-200 text-xs font-medium">
                  Background Dark
                </Text>
              </View>
              <Text className="text-neutral-400 font-mono text-xs">#121212</Text>
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className="w-5 h-5 rounded-full bg-[#1E1E1E] mr-3 border border-neutral-700" />
                <Text className="text-neutral-200 text-xs font-medium">
                  Surface Dark
                </Text>
              </View>
              <Text className="text-neutral-400 font-mono text-xs">#1E1E1E</Text>
            </View>
          </View>
        </View>

        {/* Social Channels */}
        <View className="mb-6">
          <Text className="text-[#FFD700] text-xs font-bold uppercase tracking-widest mb-3">
            Connect With Us
          </Text>
          <SocialLinksRow variant="cards" />
        </View>

        {/* App Updates (Automatic OTA) */}
        <View className="mb-6">
          <Text className="text-[#FFD700] text-xs font-bold uppercase tracking-widest mb-3">
            App Updates
          </Text>

          <View className="bg-[#1E1E1E] rounded-xl border border-neutral-800 p-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-neutral-400 text-xs">Auto-Updates</Text>
              <View className="flex-row items-center">
                <View className="w-2 h-2 rounded-full bg-emerald-400 mr-1.5" />
                <Text className="text-emerald-400 font-semibold text-xs">Active</Text>
              </View>
            </View>
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-neutral-400 text-xs">Channel</Text>
              <Text className="text-neutral-200 font-mono text-xs">
                {Updates.channel ?? (__DEV__ ? 'development' : 'production')}
              </Text>
            </View>
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-neutral-400 text-xs">Runtime Version</Text>
              <Text className="text-neutral-200 font-mono text-xs">
                {Updates.runtimeVersion ?? '1.0.0'}
              </Text>
            </View>
            <Text className="text-neutral-400 text-[11px] leading-relaxed">
              Updates download and apply automatically in the background whenever a new version is published.
            </Text>
          </View>
        </View>

        {/* Shanti Mantra Footer */}
        <View className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 items-center my-3">
          <Text className="text-[#FFD700] font-serif text-sm text-center leading-relaxed">
            ॐ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः।{'\n'}
            सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत्॥
          </Text>
          <Text className="text-white font-bold text-sm mt-2 text-center leading-tight">
            Nirakaar{'\n'}
            <Text className="text-[#FFD700] text-xs font-semibold">Bhaktimay • v1.0.0</Text>
          </Text>
        </View>
      </ScrollView>

      {/* Persistent MiniPlayer above the bottom tab bar */}
      <MiniPlayer />
    </SafeAreaView>
  );
}
