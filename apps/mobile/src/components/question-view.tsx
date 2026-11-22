import type { QuizQuestion } from "@hhpatente/shared";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { mediaUrl } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { colors, radius, shadow } from "@/lib/theme";
import { Ltr } from "./ltr";

interface Props {
  question: QuizQuestion;
  index: number;
  total: number;
  /** The learner's answer, if given. */
  selected: boolean | undefined;
  /** Practice mode: show right/wrong and the explanation once answered. */
  reveal: boolean;
  onAnswer: (answer: boolean) => void;
  onPrevious?: () => void;
  onNext?: () => void;
}

export function QuestionView({
  question,
  index,
  total,
  selected,
  reveal,
  onAnswer,
  onPrevious,
  onNext,
}: Props) {
  const { t, it, rtl, showSubtitle } = useI18n();
  const answered = selected !== undefined;
  const showResult = reveal && answered;
  const isCorrect = selected === question.answer;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.progressRow}>
        <NavButton icon="previous" rtl={rtl} onPress={onPrevious} />
        <View style={styles.progressMiddle}>
          <Ltr>
            <Text style={styles.counter}>
              {index + 1} / {total}
            </Text>
          </Ltr>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${((index + 1) / total) * 100}%` }]} />
          </View>
        </View>
        <NavButton icon="next" rtl={rtl} onPress={onNext} />
      </View>

      {question.imageKey ? (
        <View style={styles.imageCard}>
          <Image
            source={mediaUrl(question.imageKey)}
            style={styles.image}
            contentFit="contain"
            accessibilityIgnoresInvertColors
          />
        </View>
      ) : null}

      <View style={styles.questionCard}>
        {/* The exam is in Italian: keep this text left-to-right in every locale. */}
        <Ltr>
          <Text style={styles.textIt}>{question.textIt}</Text>
        </Ltr>
        {showSubtitle && (
          <Text style={[styles.translation, !question.translation && styles.muted]}>
            {question.translation ?? t.notTranslatedYet}
          </Text>
        )}
      </View>

      <View style={styles.answers}>
        {([true, false] as const).map((value) => {
          const chosen = selected === value;
          const resultStyle = showResult
            ? value === question.answer
              ? styles.answerRight
              : chosen
                ? styles.answerWrong
                : null
            : chosen
              ? styles.answerChosen
              : null;
          return (
            <Pressable
              key={String(value)}
              accessibilityRole="button"
              accessibilityState={{ selected: chosen, disabled: showResult }}
              disabled={showResult}
              onPress={() => onAnswer(value)}
              style={({ pressed }) => [styles.answer, resultStyle, pressed && styles.pressed]}
            >
              <Text style={[styles.answerLabel, chosen && !showResult && styles.answerLabelChosen]}>
                {value ? it.trueLabel : it.falseLabel}
              </Text>
              {showSubtitle && (
                <Text style={[styles.answerSub, chosen && !showResult && styles.answerSubChosen]}>
                  {value ? t.trueLabel : t.falseLabel}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>

      {showResult && (
        <View style={[styles.feedback, isCorrect ? styles.feedbackRight : styles.feedbackWrong]}>
          <Text
            style={[styles.feedbackTitle, { color: isCorrect ? colors.success : colors.danger }]}
          >
            {isCorrect ? t.correct : t.wrong}
          </Text>
          {!isCorrect && (
            <Text style={styles.feedbackText}>
              {t.correctAnswerIs}: {question.answer ? it.trueLabel : it.falseLabel}
            </Text>
          )}
          {question.explanation ? (
            <Text style={styles.feedbackText}>
              {t.explanation}: {question.explanation}
            </Text>
          ) : null}
        </View>
      )}
    </ScrollView>
  );
}

function NavButton({
  icon,
  rtl,
  onPress,
}: {
  icon: "previous" | "next";
  rtl: boolean;
  onPress?: () => void;
}) {
  const pointsLeft = (icon === "previous") !== rtl;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={icon === "previous" ? "Previous" : "Next"}
      disabled={!onPress}
      onPress={onPress}
      hitSlop={8}
      style={[styles.nav, !onPress && styles.navDisabled]}
    >
      <SymbolView
        name={{
          ios: pointsLeft ? "chevron.left" : "chevron.right",
          android: pointsLeft ? "chevron_left" : "chevron_right",
          web: pointsLeft ? "chevron_left" : "chevron_right",
        }}
        tintColor={onPress ? colors.white : colors.textMuted}
        size={20}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  progressMiddle: { flex: 1, alignItems: "center", gap: 6 },
  counter: { fontWeight: "700", color: colors.text },
  track: { alignSelf: "stretch", height: 6, borderRadius: 3, backgroundColor: colors.border },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.navy },
  nav: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  navDisabled: { backgroundColor: colors.border },
  imageCard: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 16,
    alignItems: "center",
    ...shadow,
  },
  image: { width: "100%", height: 200 },
  questionCard: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 18,
    gap: 10,
    ...shadow,
  },
  textIt: {
    fontSize: 19,
    lineHeight: 27,
    fontWeight: "600",
    color: colors.text,
    writingDirection: "ltr",
    textAlign: "left",
  },
  translation: { fontSize: 16, lineHeight: 26, color: colors.navyLight },
  muted: { color: colors.textMuted, fontStyle: "italic" },
  answers: { flexDirection: "row", gap: 12 },
  answer: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.button,
    paddingVertical: 16,
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.border,
  },
  answerChosen: { backgroundColor: colors.navy, borderColor: colors.navy },
  answerRight: { backgroundColor: colors.successBg, borderColor: colors.success },
  answerWrong: { backgroundColor: colors.dangerBg, borderColor: colors.danger },
  pressed: { opacity: 0.8 },
  answerLabel: { fontSize: 18, fontWeight: "700", color: colors.text },
  answerLabelChosen: { color: colors.white },
  answerSub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  answerSubChosen: { color: "rgba(255,255,255,0.8)" },
  feedback: { borderRadius: radius.card, padding: 16, gap: 6 },
  feedbackRight: { backgroundColor: colors.successBg },
  feedbackWrong: { backgroundColor: colors.dangerBg },
  feedbackTitle: { fontSize: 17, fontWeight: "700" },
  feedbackText: { fontSize: 15, lineHeight: 22, color: colors.text },
});
