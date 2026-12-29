import { type Messages, ONLINE_PAYMENTS } from "@hhpatente/shared";
import {
  BookOpen,
  ChartLine,
  CirclePlay,
  CircleX,
  ClipboardCheck,
  House,
  KeyRound,
  LibraryBig,
  type LucideIcon,
  Settings,
  Tag,
  TriangleAlert,
} from "lucide-react";

/** One icon per learner section, shared by the sidebar and the home tiles. */
export const TILE_ICONS: Record<keyof Messages["tiles"] | "home" | "prices", LucideIcon> = {
  home: House,
  reading: BookOpen,
  chapters: LibraryBig,
  exam: ClipboardCheck,
  mistakes: CircleX,
  signs: TriangleAlert,
  videos: CirclePlay,
  progress: ChartLine,
  settings: Settings,
  prices: ONLINE_PAYMENTS ? Tag : KeyRound,
};
