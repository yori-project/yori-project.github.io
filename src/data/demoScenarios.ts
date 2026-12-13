export type DemoId = "agents" | "ports" | "sharing" | "git";

export interface DemoTab {
  readonly id: DemoId;
  readonly label: string;
  readonly caption: string;
}

export const DEMO_TABS: readonly DemoTab[] = [
  {
    id: "agents",
    label: "Agents & Machines",
    caption: "Mac and Linux dev boxes in one window, with live coding-agent status.",
  },
  {
    id: "ports",
    label: "One-Click Ports",
    caption: "Remote dev servers appear as clickable chips — internal harness ports stay hidden.",
  },
  {
    id: "sharing",
    label: "Live Sharing",
    caption: "One driver per terminal, explicit control handover, and E2E encrypted session chat.",
  },
  {
    id: "git",
    label: "Files & Git Diffs",
    caption:
      "Inspect trees, review inline diffs, and stage or discard hunks on any paired machine.",
  },
];
