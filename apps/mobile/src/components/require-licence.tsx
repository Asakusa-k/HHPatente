import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "@/components/app-header";
import { Screen } from "@/components/screen";
import { StateView } from "@/components/state-view";
import { useHasAccess } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { paymentsEnabled, useBuyLicence, useLicencePackage } from "@/lib/billing";
import { useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { colors, radius, shadow } from "@/lib/theme";

/**
 * Paid content: shows `children` once the current licence is open. Signed-out learners are asked
 * to sign in first (access belongs to the account, so it works on the web too).
 */
export function RequireLicence({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { user, loading } = useAuth();
  const { hasAccess, access } = useHasAccess();

  if (!user && !loading) {
    return (
      <View style={styles.center}>
        <View style={styles.card}>
          <LockBadge />
          <Text style={styles.text}>{t.notSignedIn}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/account")}
            style={styles.primary}
          >
            <Text style={styles.primaryText}>{t.signIn}</Text>
          </Pressable>
        </View>
      </View>
    );
  }
  if (hasAccess === undefined) {
    return <StateView error={access.error} onRetry={() => access.refetch()} />;
  }
  if (hasAccess) return children;
  return paymentsEnabled ? <Paywall /> : <AskAdmin />;
}

/**
 * For screens that draw their own `Screen` and header: renders `children` (the whole screen)
 * once unlocked, otherwise a screen with the section's header and the sign-in or access card.
 */
export function LicenceScreen({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string | null;
  children: ReactNode;
}) {
  const { hasAccess } = useHasAccess();
  if (hasAccess) return children;
  return (
    <Screen>
      <AppHeader title={title} subtitle={subtitle} />
      <RequireLicence>{null}</RequireLicence>
    </Screen>
  );
}

/**
 * How to get access while there are no online payments: ask the admin, who needs the email of
 * the learner's account. "Check again" shows access the admin has just given.
 */
function AskAdmin() {
  const { t, format } = useI18n();
  const { licence } = usePrefs();
  const { user } = useAuth();
  const { access } = useHasAccess();
  const name = t.licences[licence];

  return (
    <ScrollView contentContainerStyle={styles.center}>
      <View style={styles.card}>
        <LockBadge />
        <Text style={styles.title}>{format(t.notOpenYet, { licence: name })}</Text>
        <Text style={styles.text}>{format(t.accessText, { licence: name })}</Text>
        <View style={styles.ask}>
          <Text style={styles.askTitle}>{t.askAdmin}</Text>
          <Text style={styles.text}>{t.askAdminText}</Text>
          <Text selectable style={styles.email}>
            {user?.email}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: access.isFetching, busy: access.isFetching }}
          disabled={access.isFetching}
          onPress={() => access.refetch()}
          style={[styles.primary, access.isFetching && styles.disabled]}
        >
          <Text style={styles.primaryText}>{t.checkAgain}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function Paywall() {
  const { t, format } = useI18n();
  const { licence } = usePrefs();
  const pkg = useLicencePackage(licence);
  const { buy, state } = useBuyLicence(licence);
  const name = t.licences[licence];
  const price = pkg.data?.product.priceString;
  const busy = state === "paying" || state === "confirming";

  return (
    <ScrollView contentContainerStyle={styles.center}>
      <View style={styles.card}>
        <LockBadge />
        <Text style={styles.title}>{format(t.lockedTitle, { licence: name })}</Text>
        <Text style={styles.text}>{format(t.lockedText, { licence: name })}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: busy || !pkg.data }}
          disabled={busy || !pkg.data}
          onPress={() => pkg.data && buy(pkg.data)}
          style={[styles.buy, (busy || !pkg.data) && styles.disabled]}
        >
          {busy ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.primaryText}>
              {price ? format(t.unlockFor, { price }) : t.unlock}
            </Text>
          )}
        </Pressable>
        {state === "confirming" ? <Text style={styles.ok}>{t.confirmingPurchase}</Text> : null}
        {state === "failed" || pkg.isError ? (
          <Text style={styles.error}>{t.purchaseFailed}</Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

function LockBadge() {
  return (
    <View style={styles.badge}>
      <SymbolView
        name={{ ios: "lock.fill", android: "lock", web: "lock" }}
        tintColor={colors.white}
        size={30}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flexGrow: 1, justifyContent: "center", padding: 16 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 24,
    gap: 14,
    alignItems: "center",
    ...shadow,
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 22, fontWeight: "800", color: colors.navy, textAlign: "center" },
  text: { fontSize: 15, lineHeight: 22, color: colors.textMuted, textAlign: "center" },
  primary: {
    alignSelf: "stretch",
    backgroundColor: colors.navy,
    borderRadius: radius.button,
    paddingVertical: 14,
    alignItems: "center",
  },
  buy: {
    alignSelf: "stretch",
    backgroundColor: colors.green,
    borderRadius: radius.button,
    paddingVertical: 16,
    alignItems: "center",
  },
  disabled: { opacity: 0.5 },
  primaryText: { color: colors.white, fontSize: 17, fontWeight: "700" },
  ask: {
    alignSelf: "stretch",
    backgroundColor: colors.cardMuted,
    borderRadius: radius.button,
    padding: 16,
    gap: 8,
  },
  askTitle: { fontSize: 17, fontWeight: "700", color: colors.navy, textAlign: "center" },
  email: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.navy,
    textAlign: "center",
    writingDirection: "ltr",
  },
  ok: { color: colors.success, fontWeight: "600", textAlign: "center" },
  error: { color: colors.danger, textAlign: "center" },
});
