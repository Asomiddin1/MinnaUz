import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import type { TextInputInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Google from 'expo-auth-session/providers/google';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Volume2,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';

import { useThemePreference } from '../components/ThemeProvider';
import { getErrorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';

WebBrowser.maybeCompleteAuthSession();

const foxMascot = require('../assets/images/home/fox-mascot.png');

const CODE_LENGTH = 6;
const RESEND_SECONDS = 45;

const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() || undefined;
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() || undefined;
const GOOGLE_ANDROID_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID?.trim() || undefined;

const HAS_GOOGLE_CLIENT_ID = Boolean(
  Platform.select({
    ios: GOOGLE_IOS_CLIENT_ID,
    android: GOOGLE_ANDROID_CLIENT_ID,
    default: GOOGLE_WEB_CLIENT_ID,
  })
);

type Step = 'email' | 'code' | 'done';
type Busy = null | 'email' | 'code' | 'resend' | 'google';

function GoogleLogo() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.82Z"
      />
      <Path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.94-2.91l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11A12 12 0 0 0 12 24Z"
      />
      <Path
        fill="#FBBC05"
        d="M5.29 14.28a7.2 7.2 0 0 1 0-4.56V6.61H1.28a12 12 0 0 0 0 10.78l4.01-3.11Z"
      />
      <Path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.18 15.23 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.11C6.23 6.86 8.88 4.75 12 4.75Z"
      />
    </Svg>
  );
}

type GoogleLoginButtonProps = {
  busy: Busy;
  onBusyChange: (busy: Busy) => void;
  onError: (message: string | null) => void;
  onSuccessToken: (token: string) => Promise<void>;
};

function GoogleOAuthButton({
  busy,
  onBusyChange,
  onError,
  onSuccessToken,
}: GoogleLoginButtonProps) {
  const isDark = useColorScheme() === 'dark';
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    iosClientId: GOOGLE_IOS_CLIENT_ID,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID,
    scopes: ['openid', 'profile', 'email'],
  });

  useEffect(() => {
    if (!response) {
      return;
    }

    if (response.type === 'cancel' || response.type === 'dismiss') {
      onBusyChange(null);
      return;
    }

    if (response.type === 'error') {
      onBusyChange(null);
      onError(
        response.error?.description ||
          response.params?.error_description ||
          'Google orqali kirishda xatolik yuz berdi.'
      );
      return;
    }

    if (response.type === 'success') {
      const token =
        response.authentication?.idToken ??
        response.authentication?.accessToken ??
        response.params?.id_token ??
        response.params?.access_token;

      if (!token) {
        onBusyChange(null);
        onError('Google hisobidan tasdiqlash tokeni olinmadi.');
        return;
      }

      onBusyChange('google');
      void onSuccessToken(token).catch((caught) => {
        onError(getErrorMessage(caught));
        onBusyChange(null);
      });
    }
  }, [response, onBusyChange, onError, onSuccessToken]);

  const handlePress = async () => {
    onError(null);
    onBusyChange('google');
    try {
      await promptAsync();
    } catch (caught) {
      onBusyChange(null);
      onError(getErrorMessage(caught));
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy !== null || !request}
      onPress={handlePress}
      className="mt-6 flex-row items-center justify-center gap-3 rounded-2xl border border-[#e4e7ec] bg-white px-5 py-3.5 active:opacity-80 disabled:opacity-60 dark:border-[#2c3b55] dark:bg-[#151e2e]">
      {busy === 'google' ? (
        <ActivityIndicator color={isDark ? '#f5f7fc' : '#101828'} size="small" />
      ) : (
        <GoogleLogo />
      )}
      <Text className="text-[14px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
        {busy === 'google' ? 'Google bilan ulanmoqda…' : 'Google orqali kirish'}
      </Text>
    </Pressable>
  );
}

export default function LoginScreen() {
  const isDark = useColorScheme() === 'dark';
  const { setPreference } = useThemePreference();
  const { sendOtp, verifyOtp, loginWithGoogle } = useAuth();

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [cooldown, setCooldown] = useState(0);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [emailFocused, setEmailFocused] = useState(false);
  const [codeFocused, setCodeFocused] = useState<number | null>(null);

  const codeRefs = useRef<(TextInputInstance | null)[]>([]);

  const muted = isDark ? '#a2aec4' : '#667085';
  const strong = isDark ? '#f5f7fc' : '#101828';
  const torii = isDark ? '#ff885f' : '#ff5b28';

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }

    const id = setTimeout(() => setCooldown((current) => current - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const goBackToEmail = () => {
    setStep('email');
    setCode(Array(CODE_LENGTH).fill(''));
    setError(null);
    setNotice(null);
    setDevCode(null);
  };

  const submitEmail = async () => {
    const trimmedEmail = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError('Toʻgʻri email manzilini kiriting.');
      return;
    }

    setError(null);
    setNotice(null);
    setBusy('email');

    try {
      const response = await sendOtp(trimmedEmail);
      setStep('code');
      setCooldown(RESEND_SECONDS);
      setDevCode(response.devCode ?? null);
      setCode(Array(CODE_LENGTH).fill(''));
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setBusy(null);
    }
  };

  const handleCodeChange = (index: number, value: string) => {
    const digits = value.replace(/\D/g, '');

    if (!digits) {
      setCode((current) => current.map((digit, i) => (i === index ? '' : digit)));
      return;
    }

    setCode((current) => {
      const next = [...current];
      digits.split('').forEach((digit, offset) => {
        if (index + offset < CODE_LENGTH) {
          next[index + offset] = digit;
        }
      });
      return next;
    });

    const landed = Math.min(index + digits.length, CODE_LENGTH - 1);
    codeRefs.current[landed]?.focus();
    setError(null);
  };

  const handleCodeKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !code[index] && index > 0) {
      codeRefs.current[index - 1]?.focus();
      setCode((current) => current.map((digit, i) => (i === index - 1 ? '' : digit)));
    }
  };

  const submitCode = async () => {
    const enteredCode = code.join('');

    if (code.some((digit) => !digit) || enteredCode.length < CODE_LENGTH) {
      setError('Olti xonali kodni toʻliq kiriting.');
      return;
    }

    setError(null);
    setBusy('code');

    try {
      setStep('done');
      await verifyOtp(email.trim(), enteredCode);
    } catch (caught) {
      setStep('code');
      setError(getErrorMessage(caught));
      setCode(Array(CODE_LENGTH).fill(''));
      codeRefs.current[0]?.focus();
    } finally {
      setBusy(null);
    }
  };

  const resendCode = async () => {
    if (cooldown > 0 || busy !== null) {
      return;
    }

    setError(null);
    setBusy('resend');

    try {
      const response = await sendOtp(email.trim());
      setCode(Array(CODE_LENGTH).fill(''));
      setCooldown(RESEND_SECONDS);
      setDevCode(response.devCode ?? null);
      codeRefs.current[0]?.focus();
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setBusy(null);
    }
  };

  const handleGoogleSuccessToken = async (token: string) => {
    setStep('done');
    try {
      await loginWithGoogle(token);
    } catch (caught) {
      setStep('email');
      throw caught;
    } finally {
      setBusy(null);
    }
  };

  const handleUnconfiguredGoogle = () => {
    setError(null);
    setNotice(
      'Google Client ID hali .env faylida sozlanmagan (EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID / ANDROID / WEB). Hozircha email kodi bilan kiring.'
    );
  };

  const progress = step === 'email' ? 1 : 2;

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]">
      {/* Ambient background */}
      <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
        <View className="absolute -right-32 -top-40 h-80 w-80 rounded-full bg-[#ff5b28]/5 dark:bg-[#ff5b28]/10" />
        <View className="absolute -left-36 top-1/3 h-72 w-72 rounded-full bg-[#38bdf8]/5 dark:bg-[#38bdf8]/5" />
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: 28,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="mb-5 flex-row items-center justify-between">
            {step === 'code' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Emailga qaytish"
                onPress={goBackToEmail}
                className="h-10 w-10 items-center justify-center rounded-full border border-[#e4e7ec] bg-white/80 active:opacity-70 dark:border-[#233048] dark:bg-[#151e2e]/80">
                <ArrowLeft color={strong} size={18} />
              </Pressable>
            ) : (
              <View className="h-10 w-10" />
            )}

            <View className="flex-row items-center gap-1.5 rounded-full border border-[#ff5b28]/20 bg-[#fff1eb] px-3 py-1.5 dark:border-[#ff885f]/25 dark:bg-[#31261f]">
              <Sparkles color={torii} size={13} />
              <Text className="text-[10px] font-extrabold tracking-widest text-[#ff5b28] dark:text-[#ff885f]">
                MINNAUZ
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isDark ? 'Kunduzgi mavzu' : 'Tungi mavzu'}
              onPress={() => setPreference(isDark ? 'light' : 'dark')}
              className="h-10 w-10 items-center justify-center rounded-full border border-[#e4e7ec] bg-white/80 active:opacity-70 dark:border-[#233048] dark:bg-[#151e2e]/80">
              {isDark ? <Sun color={strong} size={18} /> : <Moon color={strong} size={18} />}
            </Pressable>
          </View>

          {/* Mini hero */}
          <View className="mb-5 flex-row items-center gap-4">
            <View className="relative h-[100px] w-[100px] items-center justify-center">
              <LinearGradient
                colors={['#ff824d', '#ff5b28', '#ff5b2810']}
                start={{ x: 0.32, y: 0.28 }}
                end={{ x: 1, y: 1 }}
                style={{
                  position: 'absolute',
                  top: 6,
                  bottom: 6,
                  left: 6,
                  right: 6,
                  borderRadius: 999,
                }}
              />
              <Image
                source={foxMascot}
                className="h-[104px] w-[80px]"
                style={{ position: 'absolute', bottom: -6 }}
                resizeMode="contain"
              />
              <View className="absolute -bottom-1 right-1 flex-row items-center gap-1 rounded-full bg-[#ff5b28] px-2 py-0.5">
                <Volume2 color="#ffffff" size={9} />
                <Text className="text-[8px] font-bold text-white">Birga!</Text>
              </View>
            </View>

            <View className="min-w-0 flex-1">
              <Text className="text-[21px] font-extrabold leading-[26px] text-[#101828] dark:text-[#f5f7fc]">
                Yaponiyaga yoʻl
              </Text>
              <Text className="text-[21px] font-extrabold leading-[26px] text-[#ff5b28] dark:text-[#ff885f]">
                shu yerdan boshlanadi.
              </Text>
              <View className="mt-2 flex-row items-center gap-1.5 self-start rounded-full border border-[#e4e7ec] bg-white/80 px-2.5 py-1 dark:border-[#2c3b55] dark:bg-[#151e2e]/80">
                <BookOpenCheck color={torii} size={12} />
                <Text className="text-[10px] font-bold text-[#475467] dark:text-[#c5cfdf]">
                  JLPT N5 → N1
                </Text>
              </View>
            </View>
          </View>

          {/* Auth card */}
          <View
            className="overflow-hidden rounded-[30px] border border-[#e4e7ec] bg-white/95 p-6 dark:border-[#233048] dark:bg-[#151e2e]"
            style={{
              shadowColor: '#101828',
              shadowOffset: { width: 0, height: 18 },
              shadowOpacity: 0.08,
              shadowRadius: 30,
              elevation: 6,
            }}>
            <View pointerEvents="none" className="absolute left-0 right-0 top-0 items-center">
              <LinearGradient
                colors={['#ff5b2800', '#ff5b28', '#ff5b2800']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ height: 3, width: '65%', borderRadius: 999 }}
              />
            </View>

            {/* Step progress */}
            <View className="mb-6 flex-row items-center gap-2">
              <View
                className={`h-1.5 flex-1 rounded-full ${
                  progress >= 1 ? 'bg-[#ff5b28]' : 'bg-[#e4e7ec] dark:bg-[#2c3b55]'
                }`}
              />
              <View
                className={`h-1.5 flex-1 rounded-full ${
                  progress >= 2 ? 'bg-[#ff5b28]' : 'bg-[#e4e7ec] dark:bg-[#2c3b55]'
                }`}
              />
              <Text className="ml-1 w-7 text-right text-[11px] font-bold text-[#667085] dark:text-[#a2aec4]">
                {step === 'done' ? '✓' : `${progress}/2`}
              </Text>
            </View>

            {step === 'done' ? (
              <View className="py-4">
                <View className="relative mx-auto h-36 w-36 items-center justify-center">
                  <LinearGradient
                    colors={['#ff824d', '#ff5b28', '#ff5b2810']}
                    start={{ x: 0.32, y: 0.28 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      position: 'absolute',
                      top: 16,
                      bottom: 16,
                      left: 16,
                      right: 16,
                      borderRadius: 999,
                    }}
                  />
                  <Image source={foxMascot} className="h-[144px] w-[112px]" resizeMode="contain" />
                  <View className="absolute right-0 top-0 h-9 w-9 items-center justify-center rounded-full bg-[#26c983]">
                    <Check color="#ffffff" size={20} strokeWidth={3} />
                  </View>
                </View>

                <Text className="mt-5 text-center text-[25px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                  Muvaffaqiyatli kirdingiz.
                </Text>
                <Text className="mt-2 text-center text-[13px] text-[#667085] dark:text-[#a2aec4]">
                  Sizni panelga oʻtkazmoqdamiz…
                </Text>
                <ActivityIndicator className="mt-5" color={torii} size="small" />
              </View>
            ) : step === 'email' ? (
              <>
                <Text className="text-[25px] font-extrabold tracking-tight text-[#101828] dark:text-[#f5f7fc]">
                  Xush kelibsiz!
                </Text>
                <Text className="mt-2 text-[13px] leading-5 text-[#667085] dark:text-[#a2aec4]">
                  Davom etish uchun hisobingizga kiring — parol kerak emas.
                </Text>

                {HAS_GOOGLE_CLIENT_ID ? (
                  <GoogleOAuthButton
                    busy={busy}
                    onBusyChange={setBusy}
                    onError={setError}
                    onSuccessToken={handleGoogleSuccessToken}
                  />
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy !== null}
                    onPress={handleUnconfiguredGoogle}
                    className="mt-6 flex-row items-center justify-center gap-3 rounded-2xl border border-[#e4e7ec] bg-white px-5 py-3.5 active:opacity-80 disabled:opacity-60 dark:border-[#2c3b55] dark:bg-[#151e2e]">
                    <GoogleLogo />
                    <Text className="text-[14px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                      Google orqali kirish
                    </Text>
                  </Pressable>
                )}

                {notice ? (
                  <View className="mt-3 rounded-2xl border border-[#fec84b] bg-[#fffaeb] px-3.5 py-2.5 dark:border-[#854a0e] dark:bg-[#2f2212]">
                    <Text className="text-[12px] font-medium leading-4 text-[#b54708] dark:text-[#fec84b]">
                      {notice}
                    </Text>
                  </View>
                ) : null}

                <View className="my-6 flex-row items-center gap-3">
                  <View className="h-px flex-1 bg-[#e4e7ec] dark:bg-[#233048]" />
                  <Text className="text-[10px] font-bold uppercase tracking-widest text-[#667085] dark:text-[#a2aec4]">
                    yoki
                  </Text>
                  <View className="h-px flex-1 bg-[#e4e7ec] dark:bg-[#233048]" />
                </View>

                <Text className="text-[10px] font-bold uppercase tracking-widest text-[#667085] dark:text-[#a2aec4]">
                  Email
                </Text>
                <View
                  className={`mt-2 h-12 flex-row items-center rounded-2xl border px-4 ${
                    emailFocused
                      ? 'border-[#ff5b28]/60 bg-white dark:border-[#ff885f]/60 dark:bg-[#1b263a]'
                      : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                  }`}>
                  <Mail color={emailFocused ? torii : muted} size={16} />
                  <TextInput
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      if (error) setError(null);
                      if (notice) setNotice(null);
                    }}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                    onSubmitEditing={submitEmail}
                    placeholder="siz@misol.uz"
                    placeholderTextColor={isDark ? '#64748b' : '#98a2b3'}
                    keyboardType="email-address"
                    inputMode="email"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    returnKeyType="send"
                    className="ml-3 flex-1 py-3 text-[15px] text-[#101828] dark:text-[#f5f7fc]"
                  />
                </View>

                {error ? (
                  <View className="mt-3 rounded-2xl border border-[#fda29b] bg-[#fef3f2] px-3.5 py-2.5 dark:border-[#912018] dark:bg-[#3a1618]">
                    <Text className="text-[12.5px] font-medium text-[#b42318] dark:text-[#fda29b]">
                      {error}
                    </Text>
                  </View>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  disabled={busy !== null}
                  onPress={submitEmail}
                  className="mt-4 overflow-hidden rounded-2xl active:opacity-90 disabled:opacity-70"
                  style={{
                    shadowColor: '#ff5b28',
                    shadowOffset: { width: 0, height: 10 },
                    shadowOpacity: 0.25,
                    shadowRadius: 16,
                    elevation: 6,
                  }}>
                  <LinearGradient
                    colors={['#ffa05f', '#ff5029']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingVertical: 15,
                      gap: 8,
                    }}>
                    <Text className="text-[15px] font-bold text-white">
                      {busy === 'email' ? 'Yuborilmoqda…' : 'Kirish kodi yuborish'}
                    </Text>
                    {busy === 'email' ? (
                      <ActivityIndicator color="#ffffff" size="small" />
                    ) : (
                      <ArrowRight color="#ffffff" size={17} />
                    )}
                  </LinearGradient>
                </Pressable>

                <View className="mt-4 flex-row items-center justify-center gap-1.5">
                  <ShieldCheck color="#26c983" size={14} />
                  <Text className="text-center text-[11.5px] font-medium text-[#667085] dark:text-[#a2aec4]">
                    Bir martalik 6 xonali kod orqali xavfsiz kirish.
                  </Text>
                </View>
              </>
            ) : (
              <>
                <Text className="text-[25px] font-extrabold tracking-tight text-[#101828] dark:text-[#f5f7fc]">
                  Xatlaringizni tekshiring
                </Text>
                <Text className="mt-2 text-[13px] leading-5 text-[#667085] dark:text-[#a2aec4]">
                  Biz olti xonali kodni yubordik:{' '}
                  <Text className="font-semibold text-[#101828] dark:text-[#f5f7fc]">{email}</Text>
                </Text>

                {devCode ? (
                  <View className="mt-3 flex-row items-center gap-2 self-start rounded-xl border border-dashed border-[#ff5b28]/40 bg-[#fff1eb] px-3 py-2 dark:border-[#ff885f]/40 dark:bg-[#31261f]">
                    <Text className="text-[11px] font-semibold text-[#ff5b28] dark:text-[#ff885f]">
                      Demo kod:
                    </Text>
                    <Text className="text-[13px] font-bold tracking-[4px] text-[#ff5b28] dark:text-[#ff885f]">
                      {devCode}
                    </Text>
                  </View>
                ) : null}

                <View className="mt-5 flex-row gap-2">
                  {code.map((digit, index) => (
                    <TextInput
                      key={index}
                      ref={(input) => {
                        codeRefs.current[index] = input;
                      }}
                      value={digit}
                      onChangeText={(value) => handleCodeChange(index, value)}
                      onKeyPress={({ nativeEvent }) => handleCodeKeyPress(index, nativeEvent.key)}
                      onFocus={() => setCodeFocused(index)}
                      onBlur={() => setCodeFocused(null)}
                      inputMode="numeric"
                      keyboardType="number-pad"
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      textContentType={index === 0 ? 'oneTimeCode' : 'none'}
                      maxLength={CODE_LENGTH}
                      accessibilityLabel={`${index + 1}-raqam`}
                      className={`h-[52px] flex-1 rounded-2xl border text-center text-[22px] font-bold text-[#101828] dark:text-[#f5f7fc] ${
                        codeFocused === index
                          ? 'border-[#ff5b28]/60 bg-white dark:border-[#ff885f]/60 dark:bg-[#1b263a]'
                          : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                      }`}
                    />
                  ))}
                </View>

                {error ? (
                  <View className="mt-3 rounded-2xl border border-[#fda29b] bg-[#fef3f2] px-3.5 py-2.5 dark:border-[#912018] dark:bg-[#3a1618]">
                    <Text className="text-[12.5px] font-medium text-[#b42318] dark:text-[#fda29b]">
                      {error}
                    </Text>
                  </View>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  disabled={busy !== null}
                  onPress={submitCode}
                  className="mt-5 overflow-hidden rounded-2xl active:opacity-90 disabled:opacity-70"
                  style={{
                    shadowColor: '#ff5b28',
                    shadowOffset: { width: 0, height: 10 },
                    shadowOpacity: 0.25,
                    shadowRadius: 16,
                    elevation: 6,
                  }}>
                  <LinearGradient
                    colors={['#ffa05f', '#ff5029']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingVertical: 15,
                      gap: 8,
                    }}>
                    <Text className="text-[15px] font-bold text-white">
                      {busy === 'code' ? 'Tekshirilmoqda…' : 'Tasdiqlash va kirish'}
                    </Text>
                    {busy === 'code' ? (
                      <ActivityIndicator color="#ffffff" size="small" />
                    ) : (
                      <ArrowRight color="#ffffff" size={17} />
                    )}
                  </LinearGradient>
                </Pressable>

                <View className="mt-5 flex-row flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  {cooldown > 0 ? (
                    <Text className="text-[12.5px] text-[#667085] dark:text-[#a2aec4]">
                      Yangi kodni soʻrashingiz mumkin: {cooldown} soniya
                    </Text>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      disabled={busy !== null}
                      onPress={resendCode}
                      hitSlop={6}>
                      <Text className="text-[12.5px] font-semibold text-[#ff5b28] underline dark:text-[#ff885f]">
                        {busy === 'resend' ? 'Yuborilmoqda…' : 'Yangi kod yuborish'}
                      </Text>
                    </Pressable>
                  )}

                  <Pressable
                    accessibilityRole="button"
                    onPress={goBackToEmail}
                    hitSlop={6}
                    className="flex-row items-center gap-1">
                    <ArrowLeft color={muted} size={13} />
                    <Text className="text-[12.5px] font-medium text-[#667085] dark:text-[#a2aec4]">
                      Boshqa email ishlatish
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>

          <Text className="mt-4 px-2 text-center text-[11.5px] leading-relaxed text-[#667085] dark:text-[#a2aec4]">
            Kirish orqali Foydalanish shartlari va Maxfiylik siyosatiga rozilik bildirasiz.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
