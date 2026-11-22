import { type LessonSpan, parseLesson, youtubeId } from "@hhpatente/shared";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Ltr } from "@/components/ltr";
import { colors, radius } from "@/lib/theme";

/** Lesson text (Markdown subset from @hhpatente/shared). `ltr` keeps Italian left-to-right. */
export function LessonBody({ source, ltr = false }: { source: string; ltr?: boolean }) {
  const blocks = parseLesson(source).map((block, i) => {
    // Blocks have no stable id; the text is fixed for a render, so the index is fine.
    const key = `${block.type}-${i}`;
    if (block.type === "heading") {
      return (
        <Text key={key} style={styles.heading}>
          {block.text}
        </Text>
      );
    }
    if (block.type === "list") {
      return (
        <View key={key} style={styles.list}>
          {block.items.map((item, j) => (
            <View key={`${key}-${j}`} style={styles.item}>
              <Text style={styles.body}>•</Text>
              <Text style={[styles.body, styles.itemText]}>
                <Spans spans={item} />
              </Text>
            </View>
          ))}
        </View>
      );
    }
    return (
      <Text key={key} style={styles.body}>
        <Spans spans={block.spans} />
      </Text>
    );
  });
  return ltr ? (
    <Ltr style={styles.blocks}>{blocks}</Ltr>
  ) : (
    <View style={styles.blocks}>{blocks}</View>
  );
}

function Spans({ spans }: { spans: LessonSpan[] }) {
  return spans.map((s, i) => (
    <Text key={`${s.bold ? "b" : "t"}-${i}`} style={s.bold ? styles.bold : undefined}>
      {s.text}
    </Text>
  ));
}

/** Video lesson: YouTube thumbnail (or a plain button) that opens the video. */
export function LessonVideo({ url, title }: { url: string; title: string }) {
  const id = youtubeId(url);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={title}
      onPress={() => Linking.openURL(url)}
      style={styles.video}
    >
      {id ? (
        <Image
          source={{ uri: `https://img.youtube.com/vi/${id}/hqdefault.jpg` }}
          style={styles.thumb}
          contentFit="cover"
        />
      ) : null}
      <View style={styles.play}>
        <SymbolView
          name={{ ios: "play.fill", android: "play_arrow", web: "play_arrow" }}
          tintColor={colors.white}
          size={30}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  blocks: { gap: 14 },
  heading: { fontSize: 19, fontWeight: "800", color: colors.navy, marginTop: 6 },
  body: { fontSize: 16, lineHeight: 25, color: colors.text },
  bold: { fontWeight: "700" },
  list: { gap: 6 },
  item: { flexDirection: "row", gap: 8 },
  itemText: { flex: 1 },
  video: {
    aspectRatio: 16 / 9,
    borderRadius: radius.card,
    overflow: "hidden",
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  thumb: StyleSheet.absoluteFill,
  play: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(15,39,67,0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
});
