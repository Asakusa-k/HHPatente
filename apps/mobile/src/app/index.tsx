import { LOCALE_NATIVE_NAMES } from "@hhpatente/shared";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "@/components/app-header";
import { Screen } from "@/components/screen";
import { Tile } from "@/components/tile";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { colors, radius, shadow } from "@/lib/theme";

type TileKey = "exam" | "chapters" | "reading" | "mistakes" | "signs" | "settings";

const TILES: {
  key: TileKey;
  accent: string;
  icon: React.ComponentProps<typeof Tile>["icon"];
  href?: "/exam" | "/chapters" | "/reading" | "/mistakes" | "/settings";
}[] = [
  {
    key: "exam",
    accent: colors.navy,
    icon: { ios: "checklist", android: "checklist", web: "checklist" },
    href: "/exam",
  },
  {
    key: "chapters",
    accent: colors.green,
    icon: { ios: "books.vertical.fill", android: "menu_book", web: "menu_book" },
    href: "/chapters",
  },
  {
    key: "mistakes",
    accent: colors.red,
    icon: { ios: "exclamationmark.triangle.fill", android: "warning", web: "warning" },
    href: "/mistakes",
  },
  {
    key: "signs",
    accent: "#B45309",
    icon: { ios: "exclamationmark.octagon.fill", android: "traffic", web: "traffic" },
  },
  {
    // Theory lessons; each chapter's video lesson lives inside its lesson.
    key: "reading",
    accent: "#0369A1",
    icon: { ios: "book.closed.fill", android: "auto_stories", web: "auto_stories" },
    href: "/reading",
  },
  {
    key: "settings",
    accent: colors.navyLight,
    icon: { ios: "gearshape.fill", android: "settings", web: "settings" },
    href: "/settings",
  },
];

export default function HomeScreen() {
  const { t, it, showSubtitle } = useI18n();
  const { licence, locale } = usePrefs();
  const { user, loading } = useAuth();

  const rows: (typeof TILES)[] = [];
  for (let i = 0; i < TILES.length; i += 2) rows.push(TILES.slice(i, i + 2));

  return (
    <Screen>
      <AppHeader title={t.appName} back={false}>
        <View style={styles.brand}>
          <Image
            source={require("@/assets/images/brand/logo-mark-white.png")}
            style={styles.logo}
            contentFit="contain"
            accessibilityLabel={t.appName}
          />
          <Text style={styles.appName}>{t.appName}</Text>
        </View>
      </AppHeader>

      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/settings")}
          style={styles.chip}
        >
          <Text style={styles.chipText}>
            {t.licences[licence]} · {LOCALE_NATIVE_NAMES[locale]}
          </Text>
        </Pressable>

        {rows.map((row) => (
          <View key={row.map((r) => r.key).join("-")} style={styles.row}>
            {row.map((tile) => (
              <Tile
                key={tile.key}
                icon={tile.icon}
                accent={tile.accent}
                label={it.tiles[tile.key]}
                subtitle={showSubtitle ? t.tiles[tile.key] : null}
                badge={tile.href ? undefined : t.comingSoon}
                onPress={() =>
                  tile.href
                    ? router.push(tile.href)
                    : router.push({ pathname: "/coming-soon", params: { tile: tile.key } })
                }
              />
            ))}
          </View>
        ))}
      </ScrollView>
      {!user && !loading ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/account")}
          style={styles.banner}
        >
          <Text style={styles.bannerText}>{t.notSignedIn}</Text>
        </Pressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: "row", alignItems: "center", gap: 12 },
  logo: { width: 52, height: 34 },
  appName: { color: colors.white, fontSize: 22, fontWeight: "800" },
  content: { padding: 16, gap: 14, paddingBottom: 110 },
  chip: {
    alignSelf: "flex-start",
    backgroundColor: colors.card,
    borderRadius: radius.chip,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { color: colors.navy, fontWeight: "600" },
  row: { flexDirection: "row", gap: 14 },
  banner: {
    position: "absolute",
    bottom: 28,
    start: 24,
    end: 24,
    backgroundColor: colors.red,
    borderRadius: radius.chip,
    paddingVertical: 14,
    paddingHorizontal: 20,
    ...shadow,
  },
  bannerText: { color: colors.white, fontWeight: "600", textAlign: "center" },
});
