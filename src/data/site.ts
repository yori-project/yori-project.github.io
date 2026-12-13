export interface AgentItem {
  readonly id: string;
  readonly name: string;
  readonly command: string;
  readonly icon: string;
  readonly tint: string;
}

export interface RepoLink {
  readonly name: string;
  readonly role: string;
  readonly description: string;
  readonly url: string;
  readonly artifact: string;
}

export const SITE = {
  name: "Yori",
  tagline: "Terminals that never die.",
  description:
    "Native multi-machine terminal workspace in Rust — persistent sessions, AI coding agents, one-click port forwarding, and end-to-end encrypted live collaboration.",
  url: "https://yori-project.github.io",
  fallbackRelease: "v0.1.10",
  githubOrg: "https://github.com/yori-project",
  appRepo: "https://github.com/yori-project/yori",
  daemonRepo: "https://github.com/yori-project/yori-daemon",
  relayRepo: "https://github.com/yori-project/yori-relay",
  releasesUrl: "https://github.com/yori-project/yori/releases/latest",
} as const;

export const AGENTS: readonly AgentItem[] = [
  {
    id: "claude-code",
    name: "Claude Code",
    command: "claude",
    icon: "/icons/claude-code.svg",
    tint: "#D9775A",
  },
  { id: "codex", name: "Codex", command: "codex", icon: "/icons/codex.png", tint: "#E6E8EB" },
  {
    id: "gemini-cli",
    name: "Gemini CLI",
    command: "gemini",
    icon: "/icons/gemini-cli.png",
    tint: "#C9A0FF",
  },
  {
    id: "antigravity",
    name: "Antigravity",
    command: "agy",
    icon: "/icons/antigravity.png",
    tint: "#3186FF",
  },
  {
    id: "opencode",
    name: "OpenCode",
    command: "opencode",
    icon: "/icons/opencode.svg",
    tint: "#5AA9FF",
  },
  { id: "aider", name: "Aider", command: "aider", icon: "/icons/aider.svg", tint: "#4CC38A" },
  {
    id: "copilot-cli",
    name: "Copilot CLI",
    command: "copilot",
    icon: "/icons/copilot-cli.svg",
    tint: "#A3ABB6",
  },
  {
    id: "cursor-cli",
    name: "Cursor CLI",
    command: "cursor-agent",
    icon: "/icons/cursor-cli.svg",
    tint: "#C9CED6",
  },
  { id: "goose", name: "Goose", command: "goose", icon: "/icons/goose.svg", tint: "#F2A93B" },
  { id: "amp", name: "Amp", command: "amp", icon: "/icons/amp.svg", tint: "#FF8A8A" },
];

export const REPOS: readonly RepoLink[] = [
  {
    name: "yori",
    role: "Desktop App",
    description:
      "Native GPU-rendered workspace built in Rust with wgpu and libghostty-vt. Sidebar, tabs, split panes, port chips, git diffs, and agent catalog.",
    url: SITE.appRepo,
    artifact: "Yori-macos-aarch64.zip",
  },
  {
    name: "yori-daemon",
    role: "Per-Machine Daemon & CLI",
    description:
      "Owns terminal holders, sessions, trust store, direct/relay QUIC networking, and yielding port forwards. Survives upgrades in place.",
    url: SITE.daemonRepo,
    artifact: "yori (static Linux + macOS)",
  },
  {
    name: "yori-relay",
    role: "Zero-Knowledge QUIC Relay",
    description:
      "Routes encrypted QUIC packets when NAT blocks a direct path. Never sees terminal output, keystrokes, or keys. Public multi-region or self-hostable.",
    url: SITE.relayRepo,
    artifact: "ghcr.io/yori-project/yori-relay",
  },
];
