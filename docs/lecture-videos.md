# Lecture videos and lesson quizzes

Each theory lesson (one per chapter, see `chapter_lessons`) can have a video that we stream from
our own server, the Contabo VPS that runs the API. After the video comes a short quiz on that
chapter; passing it opens the next lesson.

## How it works for a learner

1. **Theory** lists the lessons of the licence in syllabus order, each marked _To do_, _Quiz to
   do_, _Passed · Best: 90%_ or _Locked_.
2. A lesson opens once the quiz of the previous lesson is passed (the first lesson is always
   open). Locked lessons show "Lesson locked" with a link back to the previous one.
3. The lesson page shows the video, then the lesson text, then the **lesson quiz**.
4. When the lesson has a server video, the quiz opens only after the video has been watched to
   the end. Without a server video (YouTube link or none) the quiz is open straight away.
5. The quiz has `LESSON_QUIZ.questionCount` (10) random questions of the chapter, or all of them
   when the chapter has fewer. `LESSON_QUIZ.passPercent` (80%) right answers pass it.
6. After the quiz the learner sees the score, every mistake with the right answer and the
   explanation, and the buttons **Next lesson**, **Retry quiz** and **Watch again**.
   Quiz answers also count towards Progress and Mistakes, like any other quiz.

Only learners with access to the licence (paid, or granted by an admin) can watch videos or take
quizzes; everyone else sees the paywall. Admins can open every lesson.

To open all lessons without the order, set `LESSONS_IN_ORDER = false` in
`packages/shared/src/lesson.ts`. A chapter with no questions never blocks the next lesson.

## How streaming works

- Videos are stored as **HLS** (a playlist `index.m3u8` plus short `.ts` segments, in a few
  qualities) in `VIDEO_DIR`, one folder per video, e.g. `storage/videos/b/01/it/index.m3u8`.
  In production that is `deploy/storage/videos/` on the server (already mounted into the API
  container with the rest of `deploy/storage/`).
- The dashboard asks `GET /v1/licences/:licence/chapters/:id/video` for a link. The API checks
  the learner's access and lesson order and returns a **signed link** that works for
  `VIDEO_LINK_HOURS` (4 hours):
  `https://api.hhpatente.com/videos/<token>/index.m3u8`. The token names the video folder and
  the expiry and is signed with `VIDEO_SIGNING_SECRET` (falls back to `BETTER_AUTH_SECRET`).
  Copying a link to someone else stops working after 4 hours.
- The player (`hls.js`, or Safari's own HLS) picks the quality that fits the connection, and
  remembers where the learner stopped.

## Adding a lecture video

### 1. Convert it to HLS

Run on any computer with ffmpeg (or on the server). This makes 360p, 480p and 720p versions in
4-second segments. Replace `lecture01.mp4` and the output folder:

```bash
mkdir -p b/01/it && cd b/01/it
ffmpeg -i ../../../lecture01.mp4 \
  -filter_complex "[0:v]split=3[a][b][c];[a]scale=-2:360[v360];[b]scale=-2:480[v480];[c]scale=-2:720[v720]" \
  -map "[v360]" -map 0:a -map "[v480]" -map 0:a -map "[v720]" -map 0:a \
  -c:v libx264 -preset slow -crf 23 -g 48 -keyint_min 48 -sc_threshold 0 \
  -c:a aac -b:a 128k -ac 2 \
  -b:v:0 800k -maxrate:v:0 900k -bufsize:v:0 1600k \
  -b:v:1 1400k -maxrate:v:1 1500k -bufsize:v:1 2800k \
  -b:v:2 2800k -maxrate:v:2 3000k -bufsize:v:2 5600k \
  -f hls -hls_time 4 -hls_playlist_type vod \
  -hls_segment_filename "%v/seg%03d.ts" \
  -master_pl_name index.m3u8 \
  -var_stream_map "v:0,a:0,name:360p v:1,a:1,name:480p v:2,a:2,name:720p" "%v/index.m3u8"
```

A video without sound needs `-an` instead of the `-map 0:a` and `-c:a` parts.

Folder names: licence, chapter number, language, e.g. `b/01/it`, `b/01/ur`, `c/03/en`. Only
lowercase letters, digits, `-` and `_`.

### 2. Upload it to the server

```bash
rsync -av b/01/it/ root@169.58.127.143:/opt/hhpatente/deploy/storage/videos/b/01/it/
```

If the original videos are already on the server, convert them there instead and write the
output straight into `/opt/hhpatente/deploy/storage/videos/...`.

The nightly backup (`deploy/backup.sh`) only saves the database, not `deploy/storage/`. Keep the
original video files somewhere safe as well.

### 3. Link it to the lesson

Dashboard → Admin → Translations → (chapter) → Lesson → pick the language → **Video on our
server**: `b/01/it` → Save.

A video in the learner's language is used when there is one, otherwise the Italian one.

## Checks

- `pnpm --filter @hhpatente/api test` covers the order, the quiz, the signed links (expired,
  forged and path-escaping links are refused) and serving the playlist and segments.
- In the browser: open Theory as a learner with access, play lesson 1 to the end, pass its quiz,
  and lesson 2 opens.
