export type DemoSessionId =
  "acme-web-local" | "home-local" | "acme-web-codex" | "eval-bench-gemini";

export interface TermSpan {
  readonly cls?:
    "t-green" | "t-cyan" | "t-blue" | "t-amber" | "t-coral" | "t-red" | "t-dim" | "t-bold";
  readonly text: string;
}

export interface DemoSession {
  readonly id: DemoSessionId;
  readonly groupLabel: string;
  readonly title: string;
  readonly machine: string;
  readonly branch?: string;
  readonly iconKind: "terminal" | "img";
  readonly iconSrc?: string;
  readonly dot: "running" | "working" | "finished";
  readonly badge?: string;
  readonly lines: readonly (readonly TermSpan[])[];
}

export const DEMO_SESSIONS: Record<DemoSessionId, DemoSession> = {
  "acme-web-local": {
    id: "acme-web-local",
    groupLabel: "acme-web",
    title: "acme-web · bash",
    machine: "This machine",
    branch: "main",
    iconKind: "terminal",
    dot: "running",
    lines: [
      [{ cls: "t-dim", text: "~/code/acme-web · This machine" }],
      [{ cls: "t-dim", text: "$ git status -sb" }],
      [{ cls: "t-green", text: "## main...origin/main" }],
      [{ cls: "t-amber", text: " M" }, { text: " src/components/Pricing.tsx" }],
      [],
      [{ cls: "t-dim", text: "$ pnpm typecheck" }],
      [{ cls: "t-cyan", text: "> acme-web@1.9.0 typecheck" }],
      [
        { cls: "t-green", text: "✓" },
        { text: " tsc --noEmit " },
        { cls: "t-dim", text: "(0 errors, 640ms)" },
      ],
      [],
      [
        { cls: "t-dim", text: "$ " },
        { cls: "t-bold", text: "█" },
      ],
    ],
  },
  "home-local": {
    id: "home-local",
    groupLabel: "~",
    title: "home · bash",
    machine: "This machine",
    iconKind: "terminal",
    dot: "running",
    lines: [
      [{ cls: "t-dim", text: "~ · This machine" }],
      [{ cls: "t-dim", text: "$ yori status" }],
      [
        { cls: "t-green", text: "●" },
        { cls: "t-bold", text: " dev-box " },
        { cls: "t-dim", text: "   direct   10.0.1.14      " },
        { cls: "t-green", text: "<1ms" },
      ],
      [
        { cls: "t-green", text: "●" },
        { cls: "t-bold", text: " gpu-node" },
        { cls: "t-dim", text: "   relay    eu-west-2      " },
        { cls: "t-cyan", text: "18ms" },
      ],
      [],
      [{ cls: "t-dim", text: "$ yori forward --list" }],
      [
        { cls: "t-cyan", text: "dev-box:8080" },
        { text: " → " },
        { cls: "t-green", text: "localhost:8080" },
        { cls: "t-dim", text: "  (encrypted)" },
      ],
      [],
      [
        { cls: "t-dim", text: "$ " },
        { cls: "t-bold", text: "█" },
      ],
    ],
  },
  "acme-web-codex": {
    id: "acme-web-codex",
    groupLabel: "acme-web",
    title: "Codex",
    machine: "dev-box",
    branch: "feat/pricing",
    iconKind: "img",
    iconSrc: "/icons/codex.png",
    dot: "working",
    badge: "Working · 14s",
    lines: [
      [
        { cls: "t-bold", text: "Codex" },
        { cls: "t-dim", text: " · gpt-5-codex · ~/projects/acme-web" },
      ],
      [],
      [
        { cls: "t-bold", text: ">" },
        { text: " Update checkout pricing table for annual plans with 20% savings badge." },
      ],
      [],
      [
        { cls: "t-green", text: "●" },
        { cls: "t-bold", text: " Read" },
        { cls: "t-dim", text: " src/components/Pricing.tsx" },
      ],
      [
        { cls: "t-green", text: "●" },
        { cls: "t-bold", text: " Edit" },
        { cls: "t-dim", text: " src/components/Pricing.tsx (+38 -12)" },
      ],
      [
        { cls: "t-amber", text: "●" },
        { cls: "t-bold", text: " Run " },
        { cls: "t-cyan", text: "pnpm test -- pricing" },
      ],
      [],
      [{ cls: "t-dim", text: "  ✓ renders monthly and annual billing tiers (18ms)" }],
      [{ cls: "t-dim", text: "  ✓ formats annual 20% savings badge (7ms)" }],
      [{ cls: "t-amber", text: "  ⠋ checking snapshot diff…" }],
    ],
  },
  "eval-bench-gemini": {
    id: "eval-bench-gemini",
    groupLabel: "eval-bench",
    title: "Gemini CLI",
    machine: "gpu-node",
    branch: "main",
    iconKind: "img",
    iconSrc: "/icons/gemini-cli.png",
    dot: "finished",
    badge: "Finished",
    lines: [
      [
        { cls: "t-blue", text: "✦ Gemini CLI" },
        { cls: "t-dim", text: " · ~/evals/eval-bench · gpu-node" },
      ],
      [],
      [
        { cls: "t-bold", text: ">" },
        { text: " Run 420-prompt eval suite on v2.4 and summarize regressions." },
      ],
      [],
      [
        { cls: "t-green", text: "●" },
        { cls: "t-bold", text: " Run " },
        { cls: "t-cyan", text: "python bench.py --suite v2.4 --prompts 420" },
      ],
      [],
      [{ cls: "t-dim", text: "  Suite        Pass     p50      p99" }],
      [
        { text: "  billing      " },
        { cls: "t-green", text: "140/140" },
        { cls: "t-dim", text: "  112ms    248ms" },
      ],
      [
        { text: "  auth         " },
        { cls: "t-green", text: "138/140" },
        { cls: "t-dim", text: "   94ms    210ms" },
      ],
      [
        { text: "  webhooks     " },
        { cls: "t-green", text: "140/140" },
        { cls: "t-dim", text: "  126ms    271ms" },
      ],
      [],
      [
        { cls: "t-green", text: "✓" },
        { cls: "t-bold", text: " 418 / 420 passed (99.5%)" },
        { cls: "t-dim", text: " — 0 regressions vs v2.3." },
      ],
    ],
  },
};
