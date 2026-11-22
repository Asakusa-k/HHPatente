This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

This app lives in a pnpm monorepo. Run these from `apps/mobile/`:

```bash
pnpm expo install <package>  # ALWAYS use instead of `pnpm add` — resolves SDK-compatible versions
pnpm expo start              # start the dev server (or `pnpm dev:mobile` from the repo root)
pnpm typecheck               # tsc --noEmit
pnpm doctor                  # expo-doctor: diagnose dependency and config issues
pnpm expo install --fix      # fix incompatible package versions
```

Lint with `pnpm lint` from the repo root (Biome; there is no ESLint). Run lint and typecheck before declaring any task done.

## Monorepo rules

- `react`, `react-dom` and `typescript` versions come from the pnpm catalog in the root `pnpm-workspace.yaml` and must match what this Expo SDK pins. When upgrading the SDK, update the catalog, not this package.json.
- Duplicate React or React Native copies break the app. Check with `pnpm why --depth=10 react-native` from the root.
- Metro is configured for the monorepo automatically. Do not add a custom `metro.config.js` with `watchFolders`/`nodeModulesPaths`.
- Shared types, Zod schemas and domain rules come from `@hhpatente/shared`. Don't duplicate them here.

## App structure

- Screens in `src/app/` (one Stack, no tab bar: home grid → sections, like the PBK reference app).
  Each screen draws its own `AppHeader` (navy gradient) inside a `Screen` wrapper.
- `src/lib/prefs.tsx`: learner's language and licence, saved on the device (AsyncStorage).
- `src/lib/i18n.ts`: `useI18n()` gives `t` (learner's language), `it` (Italian labels, shown as the
  main label since the exam is in Italian), `rtl` and `showSubtitle`. All UI text comes from
  `MESSAGES` in `@hhpatente/shared`; never hard-code strings.
- `src/lib/api.ts`: TanStack Query hooks for chapters, questions, mock exams and mistakes;
  `apiFetch` attaches the session cookie. `useRecorder` saves answers to the learner's account
  (no-op when signed out, never blocks the quiz).
- `src/lib/auth.ts`: Better Auth Expo client (session in SecureStore); `useAuth()` for the user.
- **Right-to-left:** `Screen` sets `direction: "rtl"` for Urdu and Pashto, which mirrors layout and
  also `textAlign: "left"`. Wrap Italian exam text and numbers like "1 / 30" in `<Ltr>`.
- Testing on the phone over USB: `adb reverse tcp:8081 tcp:8081 && adb reverse tcp:4000 tcp:4000`,
  then open `exp://127.0.0.1:8081` in Expo Go (keeps `EXPO_PUBLIC_API_URL=http://localhost:4000`).

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `pnpm dlx eas-cli@latest <command>`; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
