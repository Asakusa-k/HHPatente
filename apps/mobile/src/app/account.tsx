import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { AppHeader } from "@/components/app-header";
import { Screen } from "@/components/screen";
import { authClient, useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { colors, radius, shadow } from "@/lib/theme";

/** Email + password sign-in and sign-up. Google and Apple join once their keys exist. */
export default function AccountScreen() {
  const { t, format } = useI18n();
  const { locale } = usePrefs();
  const { user } = useAuth();
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    const result =
      mode === "signUp"
        ? await authClient.signUp.email({ name, email, password, preferredLocale: locale })
        : await authClient.signIn.email({ email, password });
    setBusy(false);
    if (result.error) {
      setError(t.authError);
      return;
    }
    router.back();
  }

  if (user) {
    return (
      <Screen>
        <AppHeader title={t.account} />
        <View style={styles.card}>
          <Text style={styles.signedIn}>{format(t.signedInAs, { email: user.email })}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => authClient.signOut()}
            style={[styles.primary, styles.secondary]}
          >
            <Text style={[styles.primaryText, styles.secondaryText]}>{t.signOut}</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const canSubmit = email.includes("@") && password.length >= 8 && (mode === "signIn" || name);
  return (
    <Screen>
      <AppHeader title={mode === "signIn" ? t.signIn : t.signUp} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            {mode === "signUp" && (
              <Field label={t.name} value={name} onChangeText={setName} autoComplete="name" />
            )}
            <Field
              label={t.email}
              value={email}
              onChangeText={setEmail}
              autoComplete="email"
              keyboardType="email-address"
            />
            <PasswordField
              label={t.password}
              value={password}
              onChangeText={setPassword}
              autoComplete={mode === "signUp" ? "new-password" : "current-password"}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !canSubmit || busy }}
              disabled={!canSubmit || busy}
              onPress={submit}
              style={[styles.primary, (!canSubmit || busy) && styles.disabled]}
            >
              {busy ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.primaryText}>{mode === "signIn" ? t.signIn : t.signUp}</Text>
              )}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setMode(mode === "signIn" ? "signUp" : "signIn");
                setError(null);
              }}
            >
              <Text style={styles.switch}>
                {mode === "signIn" ? t.switchToSignUp : t.switchToSignIn}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Field({ label, ...input }: { label: string } & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        autoCapitalize="none"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        {...input}
      />
    </View>
  );
}

/** Password input with an eye button that shows or hides what was typed. */
function PasswordField({
  label,
  ...input
}: { label: string } & React.ComponentProps<typeof TextInput>) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.passwordRow}>
        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={!visible}
          style={[styles.input, styles.passwordInput]}
          {...input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? t.hidePassword : t.showPassword}
          accessibilityState={{ selected: visible }}
          hitSlop={8}
          onPress={() => setVisible(!visible)}
          style={styles.eye}
        >
          <SymbolView
            name={
              visible
                ? { ios: "eye.slash", android: "visibility_off", web: "visibility_off" }
                : { ios: "eye", android: "visibility", web: "visibility" }
            }
            tintColor={colors.textMuted}
            size={22}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 40 },
  card: {
    margin: 16,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 20,
    gap: 14,
    ...shadow,
  },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: "600", color: colors.textMuted },
  input: {
    backgroundColor: colors.cardMuted,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  passwordRow: { justifyContent: "center" },
  passwordInput: { paddingEnd: 48, writingDirection: "ltr" },
  eye: {
    position: "absolute",
    end: 0,
    width: 48,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  error: { color: colors.danger, fontSize: 14 },
  primary: {
    backgroundColor: colors.navy,
    borderRadius: radius.button,
    paddingVertical: 15,
    alignItems: "center",
  },
  disabled: { opacity: 0.5 },
  primaryText: { color: colors.white, fontSize: 16, fontWeight: "700" },
  secondary: { backgroundColor: colors.dangerBg },
  secondaryText: { color: colors.danger },
  switch: { color: colors.navyLight, textAlign: "center", fontWeight: "600", padding: 6 },
  signedIn: { fontSize: 16, color: colors.text },
});
