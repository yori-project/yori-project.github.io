export type DemoFileId =
  | "retry.ts"
  | "retry.test.ts"
  | "idempotency.ts"
  | "invoices.ts"
  | "package.json"
  | "Pricing.tsx"
  | "notes.md"
  | "bench.py"
  | ".zshrc";

export type CodeTokenClass = "kw" | "type" | "const" | "fn" | "num";

export interface CodeToken {
  readonly cls?: CodeTokenClass;
  readonly text: string;
}

export interface DemoFileDoc {
  readonly id: DemoFileId;
  readonly name: string;
  readonly pathLabel: string;
  readonly language: string;
  readonly lines: readonly (readonly CodeToken[])[];
}

const t = (text: string): CodeToken => ({ text });
const kw = (text: string): CodeToken => ({ cls: "kw", text });
const ty = (text: string): CodeToken => ({ cls: "type", text });
const cn = (text: string): CodeToken => ({ cls: "const", text });
const fn = (text: string): CodeToken => ({ cls: "fn", text });
const num = (text: string): CodeToken => ({ cls: "num", text });

export const DEMO_FILES: Record<DemoFileId, DemoFileDoc> = {
  "retry.ts": {
    id: "retry.ts",
    name: "retry.ts",
    pathLabel: "~/projects/acme-api/src/billing · dev-box",
    language: "typescript",
    lines: [
      [kw("export interface"), t(" "), ty("RetryOptions"), t(" {")],
      [t("  maxAttempts: "), ty("number"), t(";")],
      [t("  baseDelayMs: "), ty("number"), t(";")],
      [t("  maxDelayMs?: "), ty("number"), t(";")],
      [t("  jitter?: "), ty("boolean"), t(";")],
      [t("}")],
      [],
      [kw("export const"), t(" "), cn("DEFAULT_RETRY"), t(": "), ty("RetryOptions"), t(" = {")],
      [t("  maxAttempts: "), num("4"), t(",")],
      [t("  baseDelayMs: "), num("200"), t(",")],
      [t("  maxDelayMs: "), num("5_000"), t(",")],
      [t("  jitter: "), num("true"), t(",")],
      [t("};")],
      [],
      [
        kw("function"),
        t(" "),
        fn("computeBackoffMs"),
        t("(attempt: "),
        ty("number"),
        t(", opts: "),
        ty("RetryOptions"),
        t("): "),
        ty("number"),
        t(" {"),
      ],
      [
        t("  "),
        kw("const"),
        t(" exp = opts.baseDelayMs * Math."),
        fn("pow"),
        t("("),
        num("2"),
        t(", attempt - "),
        num("1"),
        t(");"),
      ],
      [
        t("  "),
        kw("const"),
        t(" capped = Math."),
        fn("min"),
        t("(exp, opts.maxDelayMs ?? "),
        num("5_000"),
        t(");"),
      ],
      [t("  "), kw("if"), t(" (!opts.jitter) "), kw("return"), t(" capped;")],
      [t("  "), kw("const"), t(" spread = capped * "), num("0.25"), t(";")],
      [
        t("  "),
        kw("return"),
        t(" Math."),
        fn("round"),
        t("(capped - spread + Math."),
        fn("random"),
        t("() * spread * "),
        num("2"),
        t(");"),
      ],
      [t("}")],
    ],
  },
  "retry.test.ts": {
    id: "retry.test.ts",
    name: "retry.test.ts",
    pathLabel: "~/projects/acme-api/src/billing · dev-box",
    language: "typescript",
    lines: [
      [kw("import"), t(" { describe, expect, it } "), kw("from"), t(' "vitest";')],
      [kw("import"), t(" { "), fn("withRetry"), t(" } "), kw("from"), t(' "./retry";')],
      [],
      [fn("describe"), t('("billing retries", () => {')],
      [t("  "), fn("it"), t('("caps jittered backoff at 5s", '), kw("async"), t(" () => {")],
      [t("    "), kw("let"), t(" attempts = "), num("0"), t(";")],
      [t("    "), kw("const"), t(" value = "), kw("await"), t(" "), fn("withRetry"), t("(() => {")],
      [t("      attempts += "), num("1"), t(";")],
      [
        t("      "),
        kw("if"),
        t(" (attempts < "),
        num("3"),
        t(") "),
        kw("throw new"),
        t(" "),
        ty("Error"),
        t('("rate_limited");'),
      ],
      [t("      "), kw("return"), t(' "ok";')],
      [t("    });")],
      [t("    "), fn("expect"), t("(value)."), fn("toBe"), t('("ok");')],
      [t("  });")],
      [t("});")],
    ],
  },
  "idempotency.ts": {
    id: "idempotency.ts",
    name: "idempotency.ts",
    pathLabel: "~/projects/acme-api/src/billing · dev-box",
    language: "typescript",
    lines: [
      [kw("import"), t(" { createHash } "), kw("from"), t(' "node:crypto";')],
      [],
      [
        kw("export function"),
        t(" "),
        fn("invoiceKey"),
        t("(accountId: "),
        ty("string"),
        t(", invoiceId: "),
        ty("string"),
        t("): "),
        ty("string"),
        t(" {"),
      ],
      [t("  "), kw("return"), t(" "), fn("createHash"), t('("sha256")')],
      [t("    ."), fn("update"), t("(`${accountId}:${invoiceId}`)")],
      [t("    ."), fn("digest"), t('("hex")')],
      [t("    ."), fn("slice"), t("("), num("0"), t(", "), num("32"), t(");")],
      [t("}")],
    ],
  },
  "invoices.ts": {
    id: "invoices.ts",
    name: "invoices.ts",
    pathLabel: "~/projects/acme-api/src/routes · dev-box",
    language: "typescript",
    lines: [
      [kw("import"), t(" { "), fn("withRetry"), t(" } "), kw("from"), t(' "../billing/retry";')],
      [
        kw("import"),
        t(" { "),
        fn("invoiceKey"),
        t(" } "),
        kw("from"),
        t(' "../billing/idempotency";'),
      ],
      [],
      [
        kw("export async function"),
        t(" "),
        fn("chargeInvoice"),
        t("(req: "),
        ty("ChargeRequest"),
        t(") {"),
      ],
      [t("  "), kw("const"), t(" key = "), fn("invoiceKey"), t("(req.accountId, req.invoiceId);")],
      [
        t("  "),
        kw("return"),
        t(" "),
        fn("withRetry"),
        t("(() => gateway."),
        fn("charge"),
        t("({ ...req, idempotencyKey: key }));"),
      ],
      [t("}")],
    ],
  },
  "package.json": {
    id: "package.json",
    name: "package.json",
    pathLabel: "~/projects/acme-api · dev-box",
    language: "json",
    lines: [
      [t("{")],
      [t('  "name": "acme-api",')],
      [t('  "version": "2.4.0",')],
      [t('  "private": '), num("true"), t(",")],
      [t('  "scripts": {')],
      [t('    "dev": "tsx watch src/server.ts",')],
      [t('    "test": "vitest run",')],
      [t('    "typecheck": "tsc --noEmit"')],
      [t("  }")],
      [t("}")],
    ],
  },
  "Pricing.tsx": {
    id: "Pricing.tsx",
    name: "Pricing.tsx",
    pathLabel: "~/projects/acme-web/src · dev-box",
    language: "tsx",
    lines: [
      [kw("export const"), t(" "), cn("ANNUAL_DISCOUNT"), t(" = "), num("0.2"), t(";")],
      [],
      [
        kw("export function"),
        t(" "),
        fn("formatPrice"),
        t("(monthlyUsd: "),
        ty("number"),
        t(", annual: "),
        ty("boolean"),
        t("): "),
        ty("string"),
        t(" {"),
      ],
      [
        t("  "),
        kw("const"),
        t(" price = annual ? Math."),
        fn("round"),
        t("(monthlyUsd * ("),
        num("1"),
        t(" - "),
        cn("ANNUAL_DISCOUNT"),
        t(")) : monthlyUsd;"),
      ],
      [t("  "), kw("return"), t(" `$${price}/mo`;")],
      [t("}")],
    ],
  },
  "notes.md": {
    id: "notes.md",
    name: "notes.md",
    pathLabel: "~/notes · This machine",
    language: "markdown",
    lines: [
      [kw("# Release checklist — acme-api v2.4")],
      [],
      [t("- [x] Add jittered exponential backoff to billing retries")],
      [t("- [x] Verify idempotency key on duplicate webhook delivery")],
      [t("- [ ] Approve `pnpm test -- billing` on dev-box")],
      [t("- [ ] Review Gemini CLI eval suite on gpu-node (418/420 passed)")],
    ],
  },
  "bench.py": {
    id: "bench.py",
    name: "bench.py",
    pathLabel: "~/evals · gpu-node",
    language: "python",
    lines: [
      [kw("from"), t(" dataclasses "), kw("import"), t(" dataclass")],
      [],
      [
        kw("def"),
        t(" "),
        fn("run_suite"),
        t("(suite: "),
        ty("str"),
        t(", prompts: "),
        ty("int"),
        t(" = "),
        num("420"),
        t(") -> "),
        ty("dict"),
        t(":"),
      ],
      [t('    """Run prompt benchmark on gpu-node and collect p50/p99 latency."""')],
      [t("    results = "), fn("evaluate_batch"), t("(suite, limit=prompts)")],
      [
        t("    "),
        kw("return"),
        t(' {"passed": results.passed, "total": prompts, "p99_ms": results.p99}'),
      ],
    ],
  },
  ".zshrc": {
    id: ".zshrc",
    name: ".zshrc",
    pathLabel: "~ · dev-box",
    language: "zsh",
    lines: [
      [kw("export"), t(' PATH="$HOME/.local/bin:$PATH"')],
      [kw("export"), t(' EDITOR="hx"')],
      [kw("alias"), t(' ll="ls -la"')],
      [kw("alias"), t(' gs="git status -sb"')],
    ],
  },
};
