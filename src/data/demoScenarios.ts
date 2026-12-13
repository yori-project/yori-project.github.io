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
    caption: "Every machine and every coding agent in one calm window.",
  },
  {
    id: "ports",
    label: "One-Click Previews",
    caption: "Click any port in the pane bar to open a remote server straight in your browser.",
  },
  {
    id: "sharing",
    label: "Live Sharing",
    caption:
      "Share a session with a 6-digit code. One person types at a time, with chat beside you.",
  },
  {
    id: "git",
    label: "Changes & Diffs",
    caption:
      "Stage files or hunks, switch between unified and side-by-side diffs, and commit in place.",
  },
];
