export interface TreeFile {
  readonly id: string;
  readonly name: string;
  readonly kind: "folder" | "file";
  readonly hidden?: boolean;
  readonly pinnable?: boolean;
  readonly children?: readonly TreeFile[];
}

export const ACME_API_FILES: readonly TreeFile[] = [
  {
    id: "api-src",
    name: "src",
    kind: "folder",
    children: [
      {
        id: "api-billing",
        name: "billing",
        kind: "folder",
        children: [
          { id: "api-retry", name: "retry.ts", kind: "file" },
          { id: "api-retry-test", name: "retry.test.ts", kind: "file" },
          { id: "api-idem", name: "idempotency.ts", kind: "file" },
        ],
      },
      {
        id: "api-routes",
        name: "routes",
        kind: "folder",
        children: [{ id: "api-invoices", name: "invoices.ts", kind: "file" }],
      },
    ],
  },
  { id: "api-pkg", name: "package.json", kind: "file" },
];

export const ACME_WEB_FILES: readonly TreeFile[] = [
  {
    id: "web-src",
    name: "src",
    kind: "folder",
    children: [{ id: "web-pricing", name: "Pricing.tsx", kind: "file" }],
  },
  { id: "web-pkg", name: "package.json", kind: "file" },
];

export const DEV_BOX_FOLDERS: readonly TreeFile[] = [
  {
    id: "dev-projects",
    name: "projects",
    kind: "folder",
    children: [
      { id: "dev-p-api", name: "acme-api", kind: "folder", pinnable: true },
      { id: "dev-p-web", name: "acme-web", kind: "folder", pinnable: true },
      { id: "dev-p-eval", name: "eval-bench", kind: "folder", pinnable: true },
    ],
  },
  { id: "dev-dot-cfg", name: ".config", kind: "folder", hidden: true },
  { id: "dev-dot-env", name: ".zshrc", kind: "file", hidden: true },
];
