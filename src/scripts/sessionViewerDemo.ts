import { DEMO_FILES, type DemoFileDoc, type DemoFileId } from "../data/demoFiles";
import type { DemoViewId } from "../data/demoScenarios";
import { DEMO_SESSIONS, type DemoSession, type DemoSessionId } from "../data/demoSessions";

export interface SessionViewerController {
  readonly openSession: (id: DemoSessionId) => void;
  readonly openFile: (id: DemoFileId) => void;
}

export function initSessionViewerDemo(
  selectView: (id: DemoViewId) => void,
): SessionViewerController {
  const openSession = (id: DemoSessionId): void => {
    const session = DEMO_SESSIONS[id];
    renderSessionPane(session);
    updateDynamicSessionTab(session);
    highlightSessionSidebarRow(id);
    selectView("session");
  };

  const openFile = (id: DemoFileId): void => {
    const doc = DEMO_FILES[id];
    renderFileViewer(doc);
    updateFilesTab(doc);
    selectView("viewer");
    highlightFileSidebarRow(id);
  };

  bindTriggers(openSession, openFile, selectView);
  return { openSession, openFile };
}

function bindTriggers(
  openSession: (id: DemoSessionId) => void,
  openFile: (id: DemoFileId) => void,
  selectView: (id: DemoViewId) => void,
): void {
  for (const btn of document.querySelectorAll<HTMLElement>("[data-open-session]")) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.openSession as DemoSessionId | undefined;
      if (id && id in DEMO_SESSIONS) openSession(id);
    });
  }

  for (const btn of document.querySelectorAll<HTMLElement>("[data-open-file]")) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.openFile as DemoFileId | undefined;
      if (id && id in DEMO_FILES) openFile(id);
    });
  }

  document
    .querySelector<HTMLElement>("[data-close-dynamic-session]")
    ?.addEventListener("click", (event) => {
      event.stopPropagation();
      const group = document.querySelector<HTMLElement>("[data-dynamic-session-group]");
      if (group) group.hidden = true;
      selectView("workspace");
    });
}

function renderSessionPane(session: DemoSession): void {
  setText("[data-session-title]", session.title);
  setText("[data-session-machine]", session.machine);
  setIconSlot("[data-session-icon-slot]", session, 14);

  const dot = document.querySelector<HTMLElement>("[data-session-dot]");
  if (dot) dot.className = `y-dot is-${session.dot}`;

  const branchEl = document.querySelector<HTMLElement>("[data-session-branch]");
  if (branchEl) {
    branchEl.hidden = !session.branch;
    if (session.branch) setText("[data-session-branch-name]", session.branch);
  }

  const badgeEl = document.querySelector<HTMLElement>("[data-session-badge]");
  if (badgeEl) {
    badgeEl.hidden = !session.badge;
    badgeEl.textContent = session.badge ?? "";
  }

  const linesHost = document.querySelector<HTMLElement>("[data-session-lines]");
  if (!linesHost) return;
  linesHost.replaceChildren(...session.lines.map(buildTermLine));
}

function buildTermLine(spans: readonly { cls?: string; text: string }[]): HTMLElement {
  const row = document.createElement("div");
  row.className = "tl is-pre";
  if (spans.length === 0) {
    row.textContent = "\u00a0";
    return row;
  }
  for (const span of spans) {
    if (span.cls) {
      const el = document.createElement("span");
      el.className = span.cls;
      el.textContent = span.text;
      row.appendChild(el);
    } else {
      row.appendChild(document.createTextNode(span.text));
    }
  }
  return row;
}

function updateDynamicSessionTab(session: DemoSession): void {
  const group = document.querySelector<HTMLElement>("[data-dynamic-session-group]");
  if (group) group.hidden = false;
  setText("[data-dynamic-session-group-name]", session.groupLabel);
  setText("[data-dynamic-session-label]", session.title);
  setIconSlot("[data-dynamic-session-icon]", session, 13);

  const tab = document.querySelector<HTMLButtonElement>("[data-dynamic-session-tab]");
  if (tab) tab.title = `${session.title} · ${session.machine}`;
}

function highlightSessionSidebarRow(id: DemoSessionId): void {
  for (const row of document.querySelectorAll<HTMLButtonElement>("[data-sidebar-row]")) {
    row.classList.toggle("is-selected", row.dataset.openSession === id);
  }
}

function highlightFileSidebarRow(id: DemoFileId): void {
  for (const row of document.querySelectorAll<HTMLButtonElement>("[data-sidebar-row]")) {
    row.classList.toggle("is-selected", row.dataset.openFile === id);
  }
}

function renderFileViewer(doc: DemoFileDoc): void {
  setText("[data-viewer-name]", doc.name);
  setText("[data-viewer-path]", doc.pathLabel);
  setText("[data-viewer-lang]", doc.language);

  const codeHost = document.querySelector<HTMLElement>("[data-viewer-code]");
  if (!codeHost) return;
  const rows = doc.lines.map((tokens, index) => {
    const line = document.createElement("div");
    line.className = "yv-line";
    const num = document.createElement("span");
    num.textContent = String(index + 1);
    const code = document.createElement("code");
    for (const tok of tokens) {
      if (tok.cls) {
        const em = document.createElement("em");
        em.className = `syn-${tok.cls}`;
        em.textContent = tok.text;
        code.appendChild(em);
      } else {
        code.appendChild(document.createTextNode(tok.text));
      }
    }
    line.append(num, code);
    return line;
  });
  codeHost.replaceChildren(...rows);
}

function updateFilesTab(doc: DemoFileDoc): void {
  const tab = document.querySelector<HTMLButtonElement>("[data-files-tab]");
  if (tab) tab.title = `${doc.name} · ${doc.pathLabel}`;
  setText("[data-files-tab-label]", doc.name);
}

function setIconSlot(selector: string, session: DemoSession, size: number): void {
  const slot = document.querySelector<HTMLElement>(selector);
  if (!slot) return;
  if (session.iconKind === "img" && session.iconSrc) {
    const img = document.createElement("img");
    img.src = session.iconSrc;
    img.width = size;
    img.height = size;
    img.alt = "";
    slot.replaceChildren(img);
    return;
  }
  slot.replaceChildren(buildTerminalSvg(size));
}

function buildTerminalSvg(size: number): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "M3 5l8 7-8 7M13 19h8.5");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.9");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  svg.appendChild(path);
  return svg;
}

function setText(selector: string, text: string): void {
  const el = document.querySelector<HTMLElement>(selector);
  if (el) el.textContent = text;
}
