import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useUserStore } from '@/store/useUserStore';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

/**
 * First-install / signed-out onboarding popup asking the user for their name
 * to begin, with Google Auth directly below as an alternative sign-in option.
 */
export const WelcomeAuthModal: React.FC = () => {
  const { user, isHydrated, signInWithName } = useUserStore();
  const [startupSettled, setStartupSettled] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Wait for OmLaunchLoader fade-out on initial launch before showing the welcome popup
  useEffect(() => {
    const timer = setTimeout(() => {
      setStartupSettled(true);
    }, 1550);
    return () => clearTimeout(timer);
  }, []);

  const visible = isHydrated && startupSettled && !user;

  const handleSubmitName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setErrorText('कृपया अपना शुभ नाम लिखें');
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } catch {}
      return;
    }

    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}

    Keyboard.dismiss();
    setErrorText(null);
    setNameInput('');
    signInWithName(trimmed);
  };

  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {}}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-center items-center px-5"
        style={{ backgroundColor: 'rgba(10, 10, 10, 0.88)' }}
      >
        <View
          className="w-full max-w-md rounded-3xl bg-[#181818] p-6"
          style={{
            borderWidth: 1.5,
            borderColor: 'rgba(255, 215, 0, 0.35)',
            elevation: 16,
            shadowColor: '#FFD700',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.25,
            shadowRadius: 16,
          }}
        >
          {/* Sacred Emblem & Stacked Brand */}
          <View className="items-center mb-5">
            <View
              style={{
                width: 62,
                height: 62,
                borderRadius: 31,
                backgroundColor: '#1E1410',
                borderWidth: 2,
                borderColor: '#FFD700',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 10,
              }}
            >
              <Text className="text-[#FFD700] text-3xl font-bold leading-none">ॐ</Text>
            </View>
            <Text className="text-white text-2xl font-extrabold tracking-tight leading-tight">
              Nirakaar
            </Text>
            <Text className="text-[#FFD700] text-lg font-bold tracking-wide leading-tight mb-2">
              Bhaktimay
            </Text>
            <Text className="text-white text-base font-bold text-center">
              पावन स्वागत है 🙏
            </Text>
            <Text className="text-neutral-400 text-xs text-center mt-1 leading-relaxed">
              भक्ति यात्रा शुरू करने के लिए अपना शुभ नाम लिखें या Google से जुड़ें
            </Text>
          </View>

          {/* Name Input */}
          <View className="mb-3">
            <View
              className="flex-row items-center bg-[#121212] rounded-2xl px-4 py-3"
              style={{
                borderWidth: 1.2,
                borderColor: errorText
                  ? '#EF4444'
                  : isFocused || nameInput.length > 0
                    ? '#FFD700'
                    : '#2E2E2E',
              }}
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={isFocused || nameInput.length > 0 ? '#FFD700' : '#737373'}
              />
              <TextInput
                value={nameInput}
                onChangeText={(txt) => {
                  setNameInput(txt);
                  if (errorText) setErrorText(null);
                }}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                onSubmitEditing={handleSubmitName}
                placeholder="अपना शुभ नाम लिखें..."
                placeholderTextColor="#737373"
                returnKeyType="done"
                autoCapitalize="words"
                maxLength={40}
                className="flex-1 text-white text-sm ml-2.5 py-0.5"
                accessibilityLabel="Enter your name"
              />
            </View>
            {errorText ? (
              <Text className="text-red-400 text-xs mt-1.5 ml-1">{errorText}</Text>
            ) : null}
          </View>

          {/* Primary Start Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleSubmitName}
            className="w-full py-3.5 rounded-2xl bg-[#FF7F50] flex-row items-center justify-center"
            style={{
              elevation: 4,
              shadowColor: '#FF7F50',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.35,
              shadowRadius: 8,
            }}
            accessibilityRole="button"
            accessibilityLabel="Start with name"
          >
            <Text className="text-white text-sm font-extrabold mr-1.5">
              प्रवेश करें • Start Devotion
            </Text>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Divider */}
          <View className="flex-row items-center my-4">
            <View className="flex-1 h-[1px] bg-neutral-800" />
            <Text className="text-neutral-500 text-[11px] font-semibold mx-3">
              या / OR
            </Text>
            <View className="flex-1 h-[1px] bg-neutral-800" />
          </View>

          {/* Google Sign-In Below */}
          <GoogleSignInButton label="Continue with Google" />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
