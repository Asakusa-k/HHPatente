# Lesson quizzes

Each theory lesson (one per chapter) ends with a short quiz on that chapter. Passing it opens the
next lesson. Web dashboard only so far; the mobile app shows every lesson open, without the quiz.

## How it works for a learner

1. **Theory** lists the lessons of the licence in syllabus order, each marked _To do_, _Quiz to
   do_, _Passed · Best: 90%_ or _Locked_.
2. A lesson opens once the quiz of the previous lesson is passed (the first lesson is always
   open). Locked lessons show "Lesson locked" with a link back to the previous one.
3. The lesson page shows the chapter's video parts, then the lesson text, then the quiz.
4. When the chapter has video parts (`chapter_videos`), the quiz opens only after all of them have
   been watched, on the dashboard or in the app (`video_progress`). Without parts it is open
   straight away.
5. The quiz has `LESSON_QUIZ.questionCount` (10) random questions of the chapter, or all of them
   when the chapter has fewer. `LESSON_QUIZ.passPercent` (80%) right answers pass it.
6. After the quiz the learner sees the score, every mistake with the right answer and the
   explanation, and the buttons **Next lesson**, **Retry quiz** and **Watch again**.
   Quiz answers also count towards Progress and Mistakes, like any other quiz.

Only learners with access to the licence can take quizzes. Admins can open every lesson.

To open all lessons without the order, set `LESSONS_IN_ORDER = false` in
`packages/shared/src/lesson.ts`. A chapter with no questions never blocks the next lesson.

The order is a study guide, not protection: the lesson endpoint still returns a locked lesson's
content (with `status.locked`), because the app does not have the quiz that would open it.

## API

- `GET /v1/licences/:licence/lessons`: the learner's status for every lesson.
- `POST /v1/licences/:licence/chapters/:id/lesson-quiz`: starts an attempt (403 `lesson_locked`,
  409 `watch_first`). Answer and finish it with the sessions API.
- Best score and first pass are stored in `lesson_progress`.
