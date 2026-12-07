import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Keyboard,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useUserStore } from '@/store/useUserStore';
import { useAppTheme } from '@/store/useThemeStore';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

/**
 * First-install / signed-out onboarding overlay asking the user for their name
 * to begin, with Google Auth directly below as an alternative sign-in option.
 * Uses an in-tree overlay instead of native <Modal> for rock-solid Android Fabric stability.
 */
export const WelcomeAuthModal: React.FC = () => {
  const { user, isHydrated, signInWithName } = useUserStore();
  const theme = useAppTheme();
  const [startupSettled, setStartupSettled] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Wait for OmLaunchLoader fade-out before showing the welcome card
  useEffect(() => {
    const timer = setTimeout(() => {
      setStartupSettled(true);
    }, 1750);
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
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.backdrop,
        { backgroundColor: theme.modalBackdrop },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.modalCardBg,
              borderColor: theme.goldBorder,
            },
          ]}
        >
          {/* Sacred Emblem & Stacked Brand */}
          <View style={styles.headerBlock}>
            <View
              style={[
                styles.omBadge,
                {
                  backgroundColor: theme.omBadgeBg,
                  borderColor: theme.goldBright,
                },
              ]}
            >
              <Text style={[styles.omSymbol, { color: theme.gold }]}>ॐ</Text>
            </View>
            <Text style={[styles.brandTop, { color: theme.textPrimary }]}>Nirakaar</Text>
            <Text style={[styles.brandBottom, { color: theme.gold }]}>Bhaktimay</Text>
            <Text style={[styles.welcomeTitle, { color: theme.textPrimary }]}>
              पावन स्वागत है 🙏
            </Text>
            <Text style={[styles.welcomeSubtitle, { color: theme.textMuted }]}>
              भक्ति यात्रा शुरू करने के लिए अपना शुभ नाम लिखें या Google से जुड़ें
            </Text>
          </View>

          {/* Name Input */}
          <View style={styles.inputSection}>
            <View
              style={[
                styles.inputBox,
                {
                  backgroundColor: theme.inputBg,
                  borderColor: errorText
                    ? theme.errorText
                    : isFocused || nameInput.length > 0
                      ? theme.goldBright
                      : theme.border,
                },
              ]}
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={isFocused || nameInput.length > 0 ? theme.gold : theme.textSubtle}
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
                placeholderTextColor={theme.textSubtle}
                returnKeyType="done"
                autoCapitalize="words"
                maxLength={40}
                style={[styles.textInput, { color: theme.textPrimary }]}
                accessibilityLabel="Enter your name"
              />
            </View>
            {errorText ? (
              <Text style={[styles.errorText, { color: theme.errorText }]}>{errorText}</Text>
            ) : null}
          </View>

          {/* Primary Start Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleSubmitName}
            style={[styles.startButton, { backgroundColor: theme.primary }]}
            accessibilityRole="button"
            accessibilityLabel="Start with name"
          >
            <Text style={styles.startButtonText}>प्रवेश करें • Start Devotion</Text>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={[styles.dividerLine, { backgroundColor: theme.divider }]} />
            <Text style={[styles.dividerText, { color: theme.textSubtle }]}>या / OR</Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.divider }]} />
          </View>

          {/* Google Sign-In Below */}
          <GoogleSignInButton label="Continue with Google" />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    zIndex: 9998,
    elevation: 9998,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1.5,
    elevation: 16,
  },
  headerBlock: {
    alignItems: 'center',
    marginBottom: 20,
  },
  omBadge: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  omSymbol: {
    fontSize: 30,
    fontWeight: '700',
    includeFontPadding: false,
  },
  brandTop: {
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 30,
  },
  brandBottom: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
    marginBottom: 8,
  },
  welcomeTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  inputSection: {
    marginBottom: 12,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1.2,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    marginLeft: 10,
    paddingVertical: 2,
  },
  errorText: {
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
  startButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    marginRight: 6,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '600',
    marginHorizontal: 12,
  },
});
