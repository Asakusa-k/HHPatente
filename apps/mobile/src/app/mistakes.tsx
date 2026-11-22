import type { QuizQuestion } from "@hhpatente/shared";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "@/components/app-header";
import { QuestionView } from "@/components/question-view";
import { LicenceScreen } from "@/components/require-licence";
import { Screen } from "@/components/screen";
import { StateView } from "@/components/state-view";
import { useMistakes, useRecorder } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { colors, radius } from "@/lib/theme";

/** Review the questions last answered wrong; a right answer here takes them off the list. */
function MistakesScreenContent() {
  const { t, it, showSubtitle } = useI18n();
  const { user, loading } = useAuth();
  const mistakes = useMistakes();

  // Freeze the list for this review: answering refreshes the server list in the background.
  const [snapshot, setSnapshot] = useState<QuizQuestion[] | null>(null);
  if (!snapshot && mistakes.data) setSnapshot(mistakes.data);

  const header = (
    <AppHeader title={it.tiles.mistakes} subtitle={showSubtitle ? t.tiles.mistakes : null} />
  );

  if (!user && !loading) {
    return (
      <Screen>
        {header}
        <Message
          text={t.signInForMistakes}
          action={t.signIn}
          onPress={() => router.push("/account")}
        />
      </Screen>
    );
  }
  if (!snapshot) {
    return (
      <Screen>
        {header}
        <StateView error={mistakes.error} onRetry={() => mistakes.refetch()} />
      </Screen>
    );
  }
  if (snapshot.length === 0) {
    return (
      <Screen>
        {header}
        <Message text={t.noMistakes} />
      </Screen>
    );
  }
  return (
    <Screen>
      {header}
      <Review questions={snapshot} />
    </Screen>
  );
}

function Review({ questions }: { questions: QuizQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const session = useMemo(
    () => ({ mode: "mistakes" as const, questionCount: questions.length }),
    [questions.length],
  );
  const recorder = useRecorder(session);
  const question = questions[index];
  if (!question) return null;
  return (
    <QuestionView
      key={question.id}
      question={question}
      index={index}
      total={questions.length}
      selected={answers[question.id]}
      reveal
      onAnswer={(answer) => {
        setAnswers((a) => ({ ...a, [question.id]: answer }));
        recorder.record(question.id, { answer, position: index + 1 });
      }}
      onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
      onNext={index < questions.length - 1 ? () => setIndex(index + 1) : undefined}
    />
  );
}

function Message({
  text,
  action,
  onPress,
}: {
  text: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={styles.center}>
      <Text style={styles.text}>{text}</Text>
      {action && onPress ? (
        <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
          <Text style={styles.buttonText}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 28 },
  text: { fontSize: 17, lineHeight: 25, color: colors.text, textAlign: "center" },
  button: {
    backgroundColor: colors.navy,
    borderRadius: radius.button,
    paddingHorizontal: 26,
    paddingVertical: 14,
  },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: "700" },
});

/** Paid content: the screen opens once the current licence is unlocked. */
export default function MistakesScreen() {
  const { t, it, showSubtitle } = useI18n();
  return (
    <LicenceScreen title={it.tiles.mistakes} subtitle={showSubtitle ? t.tiles.mistakes : null}>
      <MistakesScreenContent />
    </LicenceScreen>
  );
}
