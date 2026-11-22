import { EXAM_RULES, isExamPassed, type QuizQuestion } from "@hhpatente/shared";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "@/components/app-header";
import { Ltr } from "@/components/ltr";
import { QuestionView } from "@/components/question-view";
import { LicenceScreen } from "@/components/require-licence";
import { Screen } from "@/components/screen";
import { StateView } from "@/components/state-view";
import { useExam, useRecorder } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { colors, radius, shadow } from "@/lib/theme";

type Phase = "intro" | "running" | "result";

/** Timed mock exam following the licence's official rules; feedback only at the end. */
function ExamScreenContent() {
  const { t, it, format, showSubtitle } = useI18n();
  const { licence } = usePrefs();
  const rules = EXAM_RULES[licence];

  const [phase, setPhase] = useState<Phase>("intro");
  const exam = useExam(phase !== "intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(Date.now());

  const questions = exam.data?.questions ?? [];
  const session = useMemo(
    () => ({ mode: "exam" as const, questionCount: Math.max(questions.length, 1) }),
    [questions.length],
  );
  const recorder = useRecorder(session);
  const duration = rules.durationMinutes * 60;
  // Full time until the clock starts (startedAt is set when the questions arrive).
  const remaining =
    startedAt === 0 ? duration : Math.max(0, duration - Math.floor((now - startedAt) / 1000));
  const finish = useCallback(() => {
    setPhase("result");
    recorder.finish();
  }, [recorder]);

  useEffect(() => {
    if (phase !== "running" || !exam.data) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [phase, exam.data]);

  useEffect(() => {
    if (phase === "running" && startedAt > 0 && remaining === 0) finish();
  }, [phase, startedAt, remaining, finish]);

  // The clock starts when the questions arrive, not when the button is pressed.
  useEffect(() => {
    if (phase === "running" && exam.data && startedAt === 0) {
      setStartedAt(Date.now());
      setNow(Date.now());
    }
  }, [phase, exam.data, startedAt]);

  function start() {
    recorder.reset();
    setAnswers({});
    setIndex(0);
    setStartedAt(0);
    setPhase("running");
    if (exam.data) exam.refetch();
  }

  const header = (
    <AppHeader
      title={it.tiles.exam}
      subtitle={showSubtitle ? t.tiles.exam : t.licences[licence]}
      trailing={
        phase === "running" && exam.data ? (
          <Text style={[styles.timer, remaining < 60 && styles.timerLow]}>
            {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
          </Text>
        ) : null
      }
    />
  );

  if (phase === "intro") {
    return (
      <Screen>
        {header}
        <View style={styles.introCard}>
          <Text style={styles.introLicence}>{t.licences[licence]}</Text>
          <Text style={styles.introRules}>
            {format(t.examIntro, {
              questions: rules.questionCount,
              minutes: rules.durationMinutes,
              errors: rules.maxErrors,
            })}
          </Text>
          <Pressable accessibilityRole="button" onPress={start} style={styles.primary}>
            <Text style={styles.primaryText}>{t.startExam}</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  if (!exam.data || exam.isFetching) {
    return (
      <Screen>
        {header}
        <StateView error={exam.error} onRetry={() => exam.refetch()} />
      </Screen>
    );
  }

  if (phase === "result") {
    const mistakes = questions.filter((q) => answers[q.id] !== q.answer);
    const passed = isExamPassed(licence, mistakes.length);
    return (
      <Screen>
        {header}
        <ScrollView contentContainerStyle={styles.resultContent}>
          <View style={[styles.resultCard, passed ? styles.passed : styles.failed]}>
            <Text style={[styles.resultTitle, { color: passed ? colors.success : colors.danger }]}>
              {passed ? t.passed : t.failed}
            </Text>
            <Text style={styles.resultText}>
              {format(t.errorsResult, { errors: mistakes.length, questions: questions.length })}
            </Text>
          </View>
          {mistakes.map((q) => (
            <MistakeRow key={q.id} question={q} given={answers[q.id]} />
          ))}
          <Pressable accessibilityRole="button" onPress={start} style={styles.primary}>
            <Text style={styles.primaryText}>{t.retry}</Text>
          </Pressable>
        </ScrollView>
      </Screen>
    );
  }

  const question = questions[index];
  if (!question) return null;
  const isLast = index === questions.length - 1;
  return (
    <Screen>
      {header}
      <QuestionView
        key={question.id}
        question={question}
        index={index}
        total={questions.length}
        selected={answers[question.id]}
        reveal={false}
        onAnswer={(answer) => {
          setAnswers((a) => ({ ...a, [question.id]: answer }));
          recorder.record(question.id, { answer, position: index + 1 });
          if (!isLast) setIndex(index + 1);
        }}
        onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
        onNext={!isLast ? () => setIndex(index + 1) : undefined}
      />
      <View style={styles.footer}>
        <Pressable accessibilityRole="button" onPress={finish} style={styles.primary}>
          <Text style={styles.primaryText}>
            {t.finish} ({Object.keys(answers).length}/{questions.length})
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

function MistakeRow({ question, given }: { question: QuizQuestion; given: boolean | undefined }) {
  const { t, it, showSubtitle } = useI18n();
  const label = (v: boolean | undefined) =>
    v === undefined ? "—" : v ? it.trueLabel : it.falseLabel;
  return (
    <View style={styles.mistake}>
      <Ltr>
        <Text style={styles.mistakeText}>{question.textIt}</Text>
      </Ltr>
      {showSubtitle && question.translation ? (
        <Text style={styles.mistakeTranslation}>{question.translation}</Text>
      ) : null}
      <Text style={styles.mistakeAnswer}>
        ✗ {label(given)} · ✓ {t.correctAnswerIs}: {label(question.answer)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  timer: { color: colors.white, fontSize: 17, fontWeight: "700", fontVariant: ["tabular-nums"] },
  timerLow: { color: "#FCA5A5" },
  introCard: {
    margin: 16,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 22,
    gap: 12,
    ...shadow,
  },
  introLicence: { fontSize: 22, fontWeight: "800", color: colors.navy },
  introRules: { fontSize: 16, lineHeight: 24, color: colors.text },
  primary: {
    backgroundColor: colors.navy,
    borderRadius: radius.button,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 6,
  },
  primaryText: { color: colors.white, fontSize: 16, fontWeight: "700" },
  footer: { paddingHorizontal: 16, paddingBottom: 28 },
  resultContent: { padding: 16, gap: 12, paddingBottom: 40 },
  resultCard: { borderRadius: radius.card, padding: 22, alignItems: "center", gap: 6 },
  passed: { backgroundColor: colors.successBg },
  failed: { backgroundColor: colors.dangerBg },
  resultTitle: { fontSize: 26, fontWeight: "800" },
  resultText: { fontSize: 16, color: colors.text },
  mistake: { backgroundColor: colors.card, borderRadius: radius.card, padding: 16, gap: 6 },
  mistakeText: { fontSize: 15, fontWeight: "600", color: colors.text, writingDirection: "ltr" },
  mistakeTranslation: { fontSize: 14, color: colors.navyLight },
  mistakeAnswer: { fontSize: 13, color: colors.danger },
});

/** Paid content: the screen opens once the current licence is unlocked. */
export default function ExamScreen() {
  const { t, it, showSubtitle } = useI18n();
  return (
    <LicenceScreen title={it.tiles.exam} subtitle={showSubtitle ? t.tiles.exam : null}>
      <ExamScreenContent />
    </LicenceScreen>
  );
}
