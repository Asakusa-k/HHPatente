import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  route("login", "routes/login.tsx"),
  layout("routes/shell.tsx", [
    index("routes/home.tsx"),
    route("reading", "routes/reading.tsx"),
    route("reading/:id", "routes/reading-chapter.tsx"),
    route("videos", "routes/videos.tsx"),
    route("chapters", "routes/chapters.tsx"),
    route("chapters/:id", "routes/chapter-practice.tsx"),
    route("exam", "routes/exam.tsx"),
    route("mistakes", "routes/mistakes.tsx"),
    route("signs", "routes/signs.tsx"),
    route("progress", "routes/progress.tsx"),
    route("prices", "routes/prices.tsx"),
    route("settings", "routes/settings.tsx"),
    route("admin", "routes/admin/overview.tsx"),
    route("admin/translations", "routes/admin/translations.tsx"),
    route("admin/translations/:licence/:chapterId", "routes/admin/translate-chapter.tsx"),
    route("admin/lessons/:licence/:chapterId", "routes/admin/lesson.tsx"),
    route("admin/users", "routes/admin/users.tsx"),
  ]),
] satisfies RouteConfig;
