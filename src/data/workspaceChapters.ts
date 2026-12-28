import type { DemoViewId } from "./demoScenarios";
import { SITE } from "./site";

export type ChapterId = "build" | "run" | "agents" | "multiplayer";

export interface ChapterAction {
  readonly label: string;
  readonly view: DemoViewId;
  readonly openFile?: string;
  readonly openShare?: boolean;
  readonly toggleDriver?: boolean;
}

export interface WorkspaceChapter {
  readonly id: ChapterId;
  readonly number: string;
  readonly title: string;
  readonly description: string;
  readonly defaultView: DemoViewId;
  readonly actions: readonly ChapterAction[];
}

export interface ProductivityRow {
  readonly label: string;
  readonly items: readonly string[];
  readonly badge?: string;
  readonly href?: string;
}

export const WORKSPACE_CHAPTERS: readonly WorkspaceChapter[] = [
  {
    id: "build",
    number: "01",
    title: "Build & review",
    description:
      "Multi-cursor file editor, rich Markdown preview, side-by-side Git diffs, hunk staging, and worktree cleanup on any machine.",
    defaultView: "viewer",
    actions: [
      { label: "Open retry.ts", view: "viewer", openFile: "retry.ts" },
      { label: "Review changes", view: "changes" },
    ],
  },
  {
    id: "run",
    number: "02",
    title: "Run & preview",
    description:
      "Persistent terminals, clickable remote dev ports, built-in Chromium browser, and frameless TailRemote desktops over Tailscale.",
    defaultView: "workspace",
    actions: [
      { label: "Preview :8080 in Chromium", view: "browser" },
      { label: "Open remote desktop", view: "desktop" },
    ],
  },
  {
    id: "agents",
    number: "03",
    title: "Agents",
    description:
      "Cross-machine status, instant approval prompts, conversation resume, and live agent visibility across every session.",
    defaultView: "agents",
    actions: [
      { label: "View active agents", view: "agents" },
      { label: "Answer approval", view: "workspace" },
    ],
  },
  {
    id: "multiplayer",
    number: "04",
    title: "Multiplayer",
    description:
      "Invite a teammate with a 6-digit code. Everyone watches at native speed, one person drives with one-click handover, plus E2E session chat.",
    defaultView: "pairing",
    actions: [
      { label: "Invite a teammate", view: "pairing", openShare: true },
      { label: "Hand over control", view: "pairing", toggleDriver: true },
    ],
  },
];

export const PRODUCTIVITY_INDEX: readonly ProductivityRow[] = [
  {
    label: "Move faster",
    items: ["Quick Actions toolbar", "Snippets", "Jump Anywhere ⌘K"],
  },
  {
    label: "Work across devices",
    items: ["Microphone pass-through to any paired machine"],
  },
  {
    label: "Native performance",
    items: ["Rust", "GPU rendering", "English & 日本語"],
  },
  {
    label: "Panel extensions",
    items: ["Notes & Kanban", "Checklists"],
    badge: "Coming very soon",
    href: SITE.pluginsRepo,
  },
];
