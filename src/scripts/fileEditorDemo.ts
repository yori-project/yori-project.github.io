import type { DemoFileDoc, DemoFileId } from "../data/demoFiles";

export interface FileEditorController {
  readonly loadFile: (doc: DemoFileDoc) => void;
}

const IDLE_HINT = "click to edit · ⌘S";
const SAVED_FLASH_MS = 1600;

export function initFileEditorDemo(): FileEditorController {
  let activeId: DemoFileId = "retry.ts";
  let activeName = "retry.ts";
  const buffers = new Map<DemoFileId, string[]>();
  const dirtyFiles = new Set<DemoFileId>();
  let savedTimer: number | undefined;

  const codeHost = document.querySelector<HTMLElement>("[data-viewer-code]");
  const saveBtn = document.querySelector<HTMLButtonElement>("[data-viewer-save]");

  const syncHeaderState = (flashSaved = false): void => {
    const dirty = dirtyFiles.has(activeId);
    const dirtyDot = document.querySelector<HTMLElement>("[data-viewer-dirty]");
    if (dirtyDot) dirtyDot.hidden = !dirty;
    if (saveBtn) saveBtn.hidden = !dirty;
    updateStatusLabel(dirty, flashSaved);
    updateFilesTabDirty(activeName, dirty);
  };

  const saveCurrent = (): void => {
    if (!codeHost) return;
    buffers.set(activeId, readCodeLines(codeHost));
    dirtyFiles.delete(activeId);
    syncHeaderState(true);
    window.clearTimeout(savedTimer);
    savedTimer = window.setTimeout(() => {
      if (!dirtyFiles.has(activeId)) syncHeaderState(false);
    }, SAVED_FLASH_MS);
  };

  const markDirty = (): void => {
    window.clearTimeout(savedTimer);
    if (codeHost) buffers.set(activeId, readCodeLines(codeHost));
    dirtyFiles.add(activeId);
    syncHeaderState(false);
  };

  const loadFile = (doc: DemoFileDoc): void => {
    window.clearTimeout(savedTimer);
    activeId = doc.id;
    activeName = doc.name;
    setText("[data-viewer-name]", doc.name);
    setText("[data-viewer-path]", doc.pathLabel);
    setText("[data-viewer-lang]", doc.language);
    if (codeHost) renderLines(codeHost, doc, buffers.get(doc.id));
    syncHeaderState(false);
  };

  codeHost?.addEventListener("input", markDirty);
  codeHost?.addEventListener("keydown", (event) => {
    handleEditorKeydown(event, codeHost, saveCurrent, markDirty);
  });
  saveBtn?.addEventListener("click", saveCurrent);

  return { loadFile };
}

function handleEditorKeydown(
  event: KeyboardEvent,
  codeHost: HTMLElement,
  onSave: () => void,
  onDirty: () => void,
): void {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
    event.preventDefault();
    onSave();
    return;
  }
  const codeEl = (event.target as HTMLElement | null)?.closest<HTMLElement>("code");
  if (!codeEl) return;
  if (event.key === "Enter") {
    event.preventDefault();
    splitLineAtCaret(codeHost, codeEl);
    onDirty();
    return;
  }
  if (event.key === "Backspace" && isCaretAtStart(codeEl)) {
    const merged = mergeWithPreviousLine(codeHost, codeEl);
    if (merged) {
      event.preventDefault();
      onDirty();
    }
  }
}

function splitLineAtCaret(codeHost: HTMLElement, codeEl: HTMLElement): void {
  const row = codeEl.closest<HTMLElement>(".yv-line");
  if (!row) return;
  const full = codeEl.textContent ?? "";
  const offset = caretOffsetIn(codeEl);
  codeEl.textContent = full.slice(0, offset);
  const nextRow = buildPlainLine(0, full.slice(offset));
  row.after(nextRow);
  renumberLines(codeHost);
  const nextCode = nextRow.querySelector<HTMLElement>("code");
  if (nextCode) placeCaret(nextCode, 0);
}

function mergeWithPreviousLine(codeHost: HTMLElement, codeEl: HTMLElement): boolean {
  const row = codeEl.closest<HTMLElement>(".yv-line");
  const prevRow = row?.previousElementSibling as HTMLElement | null;
  const prevCode = prevRow?.querySelector<HTMLElement>("code");
  if (!row || !prevCode) return false;
  const joinOffset = (prevCode.textContent ?? "").length;
  prevCode.textContent = (prevCode.textContent ?? "") + (codeEl.textContent ?? "");
  row.remove();
  renumberLines(codeHost);
  placeCaret(prevCode, joinOffset);
  return true;
}

function renderLines(
  codeHost: HTMLElement,
  doc: DemoFileDoc,
  edited: readonly string[] | undefined,
): void {
  if (edited) {
    codeHost.replaceChildren(...edited.map((text, idx) => buildPlainLine(idx + 1, text)));
    return;
  }
  const rows = doc.lines.map((tokens, idx) => buildTokenLine(idx + 1, tokens));
  codeHost.replaceChildren(...rows);
}

function buildTokenLine(
  lineNum: number,
  tokens: readonly { cls?: string; text: string }[],
): HTMLElement {
  const row = document.createElement("div");
  row.className = "yv-line";
  const num = document.createElement("span");
  num.textContent = String(lineNum);
  const code = document.createElement("code");
  code.contentEditable = "true";
  code.spellcheck = false;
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
  row.append(num, code);
  return row;
}

function buildPlainLine(lineNum: number, text: string): HTMLElement {
  const row = document.createElement("div");
  row.className = "yv-line";
  const num = document.createElement("span");
  num.textContent = String(lineNum);
  const code = document.createElement("code");
  code.contentEditable = "true";
  code.spellcheck = false;
  code.textContent = text;
  row.append(num, code);
  return row;
}

function readCodeLines(codeHost: HTMLElement): string[] {
  return [...codeHost.querySelectorAll<HTMLElement>(".yv-line code")].map(
    (el) => el.textContent ?? "",
  );
}

function renumberLines(codeHost: HTMLElement): void {
  const nums = codeHost.querySelectorAll<HTMLElement>(".yv-line > span");
  nums.forEach((span, idx) => {
    span.textContent = String(idx + 1);
  });
}

function caretOffsetIn(el: HTMLElement): number {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return (el.textContent ?? "").length;
  const range = sel.getRangeAt(0).cloneRange();
  range.selectNodeContents(el);
  range.setEnd(sel.getRangeAt(0).endContainer, sel.getRangeAt(0).endOffset);
  return range.toString().length;
}

function isCaretAtStart(el: HTMLElement): boolean {
  const sel = window.getSelection();
  if (!sel || !sel.isCollapsed || sel.rangeCount === 0) return false;
  return caretOffsetIn(el) === 0;
}

function placeCaret(el: HTMLElement, offset: number): void {
  el.focus();
  const sel = window.getSelection();
  if (!sel) return;
  const node = el.firstChild;
  const range = document.createRange();
  if (node && node.nodeType === Node.TEXT_NODE) {
    range.setStart(node, Math.min(offset, node.textContent?.length ?? 0));
  } else {
    range.setStart(el, 0);
  }
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

function updateStatusLabel(dirty: boolean, flashSaved: boolean): void {
  const status = document.querySelector<HTMLElement>("[data-viewer-status]");
  if (!status) return;
  status.classList.toggle("is-dirty", dirty);
  status.classList.toggle("is-saved", !dirty && flashSaved);
  status.textContent = dirty ? "unsaved" : flashSaved ? "saved" : IDLE_HINT;
}

function updateFilesTabDirty(name: string, dirty: boolean): void {
  const tab = document.querySelector<HTMLButtonElement>("[data-files-tab]");
  tab?.classList.toggle("is-dirty", dirty);
  setText("[data-files-tab-label]", dirty ? `${name} •` : name);
}

function setText(selector: string, text: string): void {
  const el = document.querySelector<HTMLElement>(selector);
  if (el) el.textContent = text;
}
