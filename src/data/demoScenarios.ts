export type DemoViewId =
  "workspace" | "browser" | "desktop" | "pairing" | "changes" | "agents" | "viewer" | "session";

export interface DemoTab {
  readonly id: DemoViewId;
  readonly label: string;
}

export interface DiffLine {
  readonly kind: "ctx" | "add" | "del" | "fold";
  readonly oldNum?: string;
  readonly newNum?: string;
  readonly text: string;
}

export interface DemoDiffFile {
  readonly id: string;
  readonly path: string;
  readonly added: number;
  readonly removed: number;
  readonly initiallyStaged: boolean;
  readonly hunkHeader: string;
  readonly lines: readonly DiffLine[];
}

export interface ChatMessage {
  readonly id: string;
  readonly sender: string;
  readonly initials: string;
  readonly accent: "lime" | "blue";
  readonly time: string;
  readonly text: string;
}

export const DEMO_TABS: readonly DemoTab[] = [
  { id: "workspace", label: "Workspace" },
  { id: "browser", label: "Browser" },
  { id: "desktop", label: "Remote Desktop" },
  { id: "pairing", label: "Live Pairing" },
  { id: "changes", label: "Changes & Diffs" },
  { id: "agents", label: "Agents" },
  { id: "viewer", label: "File Editor" },
];

export const INITIAL_CHAT: readonly ChatMessage[] = [
  {
    id: "m1",
    sender: "Maya",
    initials: "MY",
    accent: "blue",
    time: "15:40",
    text: "Seeing 429s from the gateway on spike traffic — does retry cap the backoff?",
  },
  {
    id: "m2",
    sender: "Alex",
    initials: "AL",
    accent: "lime",
    time: "15:41",
    text: "Capped at 5s with ±25% jitter and idempotency keys. Claude is ready to run the billing suite.",
  },
];

export interface SideBySideCell {
  readonly kind: "ctx" | "del" | "add" | "empty";
  readonly num: string;
  readonly sign: string;
  readonly text: string;
}

export interface SideBySideRow {
  readonly kind: "pair" | "fold";
  readonly foldText?: string;
  readonly left?: SideBySideCell;
  readonly right?: SideBySideCell;
}

const EMPTY_CELL: SideBySideCell = { kind: "empty", num: "", sign: "", text: "" };

function toDelCell(line: DiffLine | undefined): SideBySideCell {
  return line ? { kind: "del", num: line.oldNum ?? "", sign: "−", text: line.text } : EMPTY_CELL;
}

function toAddCell(line: DiffLine | undefined): SideBySideCell {
  return line ? { kind: "add", num: line.newNum ?? "", sign: "+", text: line.text } : EMPTY_CELL;
}

function takeKind(lines: readonly DiffLine[], start: number, kind: "del" | "add"): DiffLine[] {
  const out: DiffLine[] = [];
  for (let i = start; i < lines.length && lines[i].kind === kind; i += 1) {
    out.push(lines[i]);
  }
  return out;
}

function pairChangeRun(dels: readonly DiffLine[], adds: readonly DiffLine[]): SideBySideRow[] {
  const count = Math.max(dels.length, adds.length);
  const rows: SideBySideRow[] = [];
  for (let k = 0; k < count; k += 1) {
    rows.push({ kind: "pair", left: toDelCell(dels[k]), right: toAddCell(adds[k]) });
  }
  return rows;
}

export function pairSideBySide(lines: readonly DiffLine[]): SideBySideRow[] {
  const rows: SideBySideRow[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.kind === "fold") {
      rows.push({ kind: "fold", foldText: line.text });
      i += 1;
      continue;
    }
    if (line.kind === "ctx") {
      rows.push({
        kind: "pair",
        left: { kind: "ctx", num: line.oldNum ?? "", sign: " ", text: line.text },
        right: { kind: "ctx", num: line.newNum ?? "", sign: " ", text: line.text },
      });
      i += 1;
      continue;
    }
    const dels = takeKind(lines, i, "del");
    const adds = takeKind(lines, i + dels.length, "add");
    rows.push(...pairChangeRun(dels, adds));
    i += dels.length + adds.length;
  }
  return rows;
}

export const DEMO_DIFF_FILES: readonly DemoDiffFile[] = [
  {
    id: "retry",
    path: "src/billing/retry.ts",
    added: 21,
    removed: 5,
    initiallyStaged: false,
    hunkHeader: "@@ -1,13 +1,25 @@",
    lines: [
      { kind: "ctx", oldNum: "1", newNum: "1", text: "export interface RetryOptions {" },
      { kind: "ctx", oldNum: "2", newNum: "2", text: "  maxAttempts: number;" },
      { kind: "ctx", oldNum: "3", newNum: "3", text: "  baseDelayMs: number;" },
      { kind: "add", newNum: "4", text: "  maxDelayMs?: number;" },
      { kind: "add", newNum: "5", text: "  jitter?: boolean;" },
      { kind: "ctx", oldNum: "4", newNum: "6", text: "}" },
      {
        kind: "ctx",
        oldNum: "6",
        newNum: "8",
        text: "export const DEFAULT_RETRY: RetryOptions = {",
      },
      { kind: "del", oldNum: "7", text: "  maxAttempts: 3," },
      { kind: "del", oldNum: "8", text: "  baseDelayMs: 250," },
      { kind: "add", newNum: "9", text: "  maxAttempts: 4," },
      { kind: "add", newNum: "10", text: "  baseDelayMs: 200," },
      { kind: "add", newNum: "11", text: "  maxDelayMs: 5_000," },
      { kind: "add", newNum: "12", text: "  jitter: true," },
      { kind: "ctx", oldNum: "9", newNum: "13", text: "};" },
      {
        kind: "add",
        newNum: "15",
        text: "function computeBackoffMs(attempt: number, options: RetryOptions): number {",
      },
      {
        kind: "add",
        newNum: "16",
        text: "  const exp = options.baseDelayMs * Math.pow(2, attempt - 1);",
      },
      {
        kind: "add",
        newNum: "17",
        text: "  const capped = Math.min(exp, options.maxDelayMs ?? 5_000);",
      },
      { kind: "add", newNum: "18", text: "  if (!options.jitter) return capped;" },
      { kind: "add", newNum: "19", text: "  const spread = capped * 0.25;" },
      {
        kind: "add",
        newNum: "20",
        text: "  return Math.round(capped - spread + Math.random() * spread * 2);",
      },
      { kind: "add", newNum: "21", text: "}" },
      { kind: "fold", text: "… 5 unchanged lines" },
    ],
  },
  {
    id: "invoices",
    path: "src/routes/invoices.ts",
    added: 24,
    removed: 11,
    initiallyStaged: true,
    hunkHeader: "@@ -1,18 +1,29 @@",
    lines: [
      {
        kind: "add",
        newNum: "1",
        text: 'import { makeIdempotencyKey } from "../billing/idempotency";',
      },
      {
        kind: "ctx",
        oldNum: "1",
        newNum: "2",
        text: 'import { withRetry } from "../billing/retry";',
      },
      { kind: "ctx", oldNum: "3", newNum: "4", text: "export interface InvoiceRequest {" },
      { kind: "add", newNum: "5", text: "  invoiceId: string;" },
      { kind: "ctx", oldNum: "4", newNum: "6", text: "  customerId: string;" },
      { kind: "ctx", oldNum: "5", newNum: "7", text: "  amountCents: number;" },
      { kind: "ctx", oldNum: "6", newNum: "8", text: "}" },
      {
        kind: "ctx",
        oldNum: "8",
        newNum: "10",
        text: "export async function chargeInvoice(req: InvoiceRequest) {",
      },
      {
        kind: "add",
        newNum: "11",
        text: "  const idempotencyKey = makeIdempotencyKey(req.customerId, req.invoiceId);",
      },
      { kind: "del", oldNum: "11", text: '      headers: { "content-type": "application/json" },' },
      { kind: "add", newNum: "17", text: "      headers: {" },
      { kind: "add", newNum: "18", text: '        "content-type": "application/json",' },
      { kind: "add", newNum: "19", text: '        "idempotency-key": idempotencyKey,' },
      { kind: "add", newNum: "20", text: "      }," },
      {
        kind: "add",
        newNum: "24",
        text: "      if (response.status >= 500 || response.status === 429) {",
      },
      {
        kind: "add",
        newNum: "25",
        text: "        throw new Error(`ETIMEDOUT: gateway ${response.status}`);",
      },
      { kind: "add", newNum: "26", text: "      }" },
    ],
  },
  {
    id: "test",
    path: "src/billing/retry.test.ts",
    added: 20,
    removed: 8,
    initiallyStaged: false,
    hunkHeader: "@@ -1,15 +1,27 @@",
    lines: [
      {
        kind: "ctx",
        oldNum: "1",
        newNum: "1",
        text: 'import { describe, expect, it } from "vitest";',
      },
      { kind: "del", oldNum: "2", text: 'import { withRetry } from "./retry";' },
      { kind: "add", newNum: "2", text: 'import { isTransientError, withRetry } from "./retry";' },
      { kind: "ctx", oldNum: "4", newNum: "4", text: 'describe("withRetry", () => {' },
      {
        kind: "del",
        oldNum: "5",
        text: '  it("retries transient failures before succeeding", async () => {',
      },
      {
        kind: "add",
        newNum: "5",
        text: '  it("retries transient failures with exponential backoff", async () => {',
      },
      { kind: "ctx", oldNum: "6", newNum: "6", text: "    let calls = 0;" },
      { kind: "del", oldNum: "13", text: "    expect(calls).toBe(2);" },
      { kind: "add", newNum: "16", text: "    expect(calls).toBe(3);" },
      {
        kind: "add",
        newNum: "19",
        text: '  it("stops immediately on non-transient errors", async () => {',
      },
      {
        kind: "add",
        newNum: "20",
        text: '    expect(isTransientError(new Error("invalid_card"))).toBe(false);',
      },
      { kind: "add", newNum: "21", text: "  });" },
    ],
  },
];
