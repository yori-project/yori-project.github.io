export type AgentToolId = "file" | "changes" | "browser";

export interface AgentToolSpec {
  readonly id: AgentToolId;
  readonly name: string;
  readonly target: string;
  readonly cli: string;
  readonly statusDone: string;
  readonly caption: string;
}

export const AGENT_TOOLS: readonly AgentToolSpec[] = [
  {
    id: "file",
    name: "open_file",
    target: "retry.ts · L9–12",
    cli: "yori open src/billing/retry.ts:9-12",
    statusDone: "Opened beside the terminal. Your active editor is untouched.",
    caption: "Opens a read-only split beside the agent. Your focus and unsaved edits stay intact.",
  },
  {
    id: "changes",
    name: "open_changes",
    target: "invoices.ts",
    cli: "yori diff src/routes/invoices.ts",
    statusDone: "Opened Git Changes scrolled to src/routes/invoices.ts.",
    caption: "Jump straight to the file your agent changed, with the surrounding Git diff.",
  },
  {
    id: "browser",
    name: "browser.open",
    target: "localhost:8080/billing",
    cli: "yori browser open http://localhost:8080/billing",
    statusDone: "Verified retry policy and POST /v1/invoices → 201 via DevTools MCP.",
    caption:
      "Process-isolated Chromium pane separated from your personal browser — explicit Allow/Deny consent, live Agent driving bar, and full DevTools over MCP.",
  },
];

export const AGENT_KIT_HIGHLIGHT_LINES: ReadonlySet<number> = new Set([9, 10, 11, 12]);

export const AGENT_KIT_COMMANDS = {
  cli: ["yori open", "yori diff", "yori browser"],
  mcp: ["yori mcp", "yori setup-agents"],
} as const;
