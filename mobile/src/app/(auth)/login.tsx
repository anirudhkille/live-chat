import { Text, TextInput } from "@/components/app-text";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import {
  GoogleSignin,
  isCancelledResponse,
  isErrorWithCode,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import Svg, { Path } from "react-native-svg";

import { authApi } from "@/features/auth/api/auth-api";
import { AuthCard } from "@/features/auth/components/auth-card";
import { useAuthStore } from "@/store/auth-store";
import { useAppTheme } from "@/theme/use-app-theme";
import { GOOGLE_WEB_CLIENT_ID } from "@/lib/env";

function GoogleIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        fill="#4285F4"
      />
      <Path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <Path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <Path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </Svg>
  );
}

export default function LoginScreen() {
  const { palette } = useAppTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const setSession = useAuthStore((s) => s.setSession);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
  }, []);

  const onSend = async () => {
    if (!email.trim()) return;
    setLoading(true);
    try {
      await authApi.sendOtp(email.trim());
      router.push({
        pathname: "/(auth)/verify",
        params: { email: email.trim() },
      });
    } catch (e) {
      Alert.alert("Error", (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = async () => {
    setGoogleLoading(true);
    try {
      if (Platform.OS === "android") {
        await GoogleSignin.hasPlayServices({
          showPlayServicesUpdateDialog: true,
        });
      }

      const response = await GoogleSignin.signIn();
      if (isCancelledResponse(response)) return;

      const idToken = response.data.idToken;
      if (!idToken) {
        Alert.alert("Error", "Google did not return an ID token");
        return;
      }

      const session = await authApi.googleLogin(idToken);
      setSession({
        token: session.accessToken,
        refreshToken: session.refreshToken,
        user: session.user,
      });
      router.replace("/(tabs)");
    } catch (e) {
      if (isErrorWithCode(e) && e.code === statusCodes.SIGN_IN_CANCELLED) {
        return;
      }
      Alert.alert(
        "Google sign-in failed",
        e instanceof Error ? e.message : "Please try again.",
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const busy = loading || googleLoading;

  return (
    <AuthCard
      title="Welcome back"
      description="Enter your email and we'll send you a one-time code."
    >
      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="m@example.com"
          placeholderTextColor={palette.textMuted}
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          accessibilityLabel="Email"
          value={email}
          onChangeText={setEmail}
          onSubmitEditing={() => void onSend()}
          returnKeyType="send"
          editable={!busy}
        />
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, busy && styles.disabled]}
        onPress={onSend}
        disabled={busy || !email.trim()}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Continue"
        accessibilityState={{ disabled: busy || !email.trim() }}
      >
        {loading ? (
          <ActivityIndicator color={palette.primaryText} />
        ) : (
          <Text style={styles.primaryButtonText}>Continue</Text>
        )}
      </TouchableOpacity>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      <TouchableOpacity
        style={[styles.googleButton, busy && styles.disabled]}
        onPress={onGoogle}
        disabled={busy}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Continue with Google"
      >
        {googleLoading ? (
          <ActivityIndicator color={palette.text} />
        ) : (
          <>
            <GoogleIcon />
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          </>
        )}
      </TouchableOpacity>
    </AuthCard>
  );
}

const createStyles = (palette: ReturnType<typeof useAppTheme>["palette"]) =>
  StyleSheet.create({
    field: {
      gap: 8,
    },
    label: {
      color: palette.text,
      fontSize: 14,
      fontWeight: "600",
    },
    input: {
      minHeight: 48,
      borderWidth: 1,
      borderColor: palette.input,
      borderRadius: 10,
      paddingHorizontal: 14,
      color: palette.text,
      backgroundColor: palette.background,
      fontSize: 16,
    },
    primaryButton: {
      minHeight: 48,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: palette.primary,
    },
    primaryButtonText: {
      color: palette.primaryText,
      fontSize: 16,
      fontWeight: "600",
    },
    disabled: {
      opacity: 0.5,
    },
    dividerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: palette.divider,
    },
    dividerText: {
      color: palette.textMuted,
      fontSize: 12,
      fontWeight: "600",
      letterSpacing: 0.8,
    },
    googleButton: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      borderWidth: 1,
      borderColor: palette.input,
      borderRadius: 10,
      backgroundColor: palette.background,
    },
    googleButtonText: {
      color: palette.text,
      fontSize: 16,
      fontWeight: "600",
    },
  });
