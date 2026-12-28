import type { DemoFileId } from "../data/demoFiles";
import type { DemoViewId } from "../data/demoScenarios";
import type { ChapterId } from "../data/workspaceChapters";
import { initBrowserDesktopDemo } from "./browserDesktopDemo";
import { initChangesDemo } from "./changesDemo";
import { initOverlaysDemo } from "./overlaysDemo";
import { initPairingDemo, type PairingController } from "./pairingDemo";
import { initSessionViewerDemo } from "./sessionViewerDemo";
import { initSidebarDemo } from "./sidebarDemo";

const VIEW_TO_GROUP: Record<DemoViewId, string> = {
  workspace: "acme-api",
  browser: "acme-api",
  desktop: "desktop",
  pairing: "acme-api",
  changes: "acme-api",
  session: "session",
  viewer: "files",
  agents: "agents",
};

const VIEW_TO_CHAPTER: Record<DemoViewId, ChapterId> = {
  viewer: "build",
  changes: "build",
  workspace: "run",
  browser: "run",
  desktop: "run",
  session: "run",
  agents: "agents",
  pairing: "multiplayer",
};

export function initWorkspaceDemo(): void {
  let pairing: PairingController | undefined;
  const selectView = initViewSwitcher((id) => pairing?.setActive(id === "pairing"));
  const toggleSidebar = initSidebarDemo();
  const { toggle: toggleChat, setOpen: setChatOpen } = initChatDrawer();
  pairing = initPairingDemo(setChatOpen);
  const { openSession, openFile } = initSessionViewerDemo(selectView);
  initPaneFocus(selectView);
  initBrowserDesktopDemo(selectView);
  initOverlaysDemo({ selectView, openSession, toggleChat, toggleSidebar });
  initChapters(selectView, openFile, () => pairing?.toggleDriver());
  initPortToggle(selectView);
  initClaudeApproval();
  initAgentsControls();
  initChangesDemo();
  selectView("viewer");
}

function initViewSwitcher(onViewChange: (id: DemoViewId) => void): (id: DemoViewId) => void {
  const mirrors = document.querySelectorAll<HTMLButtonElement>("[data-demo-tab-mirror]");
  const groups = document.querySelectorAll<HTMLElement>("[data-tab-group]");
  const panels = document.querySelectorAll<HTMLElement>("[data-demo-panel]");

  const selectView = (id: DemoViewId): void => {
    const panelId: DemoViewId = id === "pairing" ? "workspace" : id;
    for (const btn of mirrors) {
      btn.classList.toggle(
        "is-active",
        btn.dataset.demoTabMirror === panelId && btn.dataset.groupOf === VIEW_TO_GROUP[id],
      );
    }
    for (const group of groups) {
      group.classList.toggle("is-active-group", group.dataset.tabGroup === VIEW_TO_GROUP[id]);
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.demoPanel !== panelId;
    }
    syncChapterHighlight(VIEW_TO_CHAPTER[id]);
    syncSidebarHighlight(panelId);
    onViewChange(id);
  };

  for (const btn of mirrors) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.demoTabMirror as DemoViewId | undefined;
      if (id) selectView(id);
    });
  }
  return selectView;
}

function initChapters(
  selectView: (id: DemoViewId) => void,
  openFile: (id: DemoFileId) => void,
  toggleDriver: () => void,
): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-ws-chapter]"));

  const activateTab = (tab: HTMLButtonElement): void => {
    const view = tab.dataset.wsDefaultView as DemoViewId | undefined;
    const chapter = tab.dataset.wsChapter as ChapterId | undefined;
    if (view) selectView(view);
    if (chapter) syncChapterHighlight(chapter);
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      const nextIndex = nextTabIndex(event.key, index, tabs.length);
      if (nextIndex === undefined) return;
      event.preventDefault();
      tabs[nextIndex].focus();
      activateTab(tabs[nextIndex]);
    });
  });

  bindChapterActions(selectView, openFile, toggleDriver);
  document
    .querySelector<HTMLElement>("[data-hero-open-browser]")
    ?.addEventListener("click", () => selectView("browser"));
}

function nextTabIndex(key: string, current: number, total: number): number | undefined {
  if (key === "ArrowRight") return (current + 1) % total;
  if (key === "ArrowLeft") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return undefined;
}

function bindChapterActions(
  selectView: (id: DemoViewId) => void,
  openFile: (id: DemoFileId) => void,
  toggleDriver: () => void,
): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-ws-action-view]")) {
    btn.addEventListener("click", () => {
      const file = btn.dataset.wsOpenFile as DemoFileId | undefined;
      const view = btn.dataset.wsActionView as DemoViewId | undefined;
      const keepChapter = btn.dataset.wsKeepChapter as ChapterId | undefined;
      if (file) openFile(file);
      else if (view) selectView(view);
      if (keepChapter) syncChapterHighlight(keepChapter);
      if (btn.dataset.wsOpenShare === "true") {
        document.querySelector<HTMLButtonElement>("[data-open-share]")?.click();
      }
      if (btn.dataset.wsToggleDriver === "true") toggleDriver();
    });
  }
}

function syncChapterHighlight(activeChapter: ChapterId): void {
  for (const tab of document.querySelectorAll<HTMLButtonElement>("[data-ws-chapter]")) {
    const active = tab.dataset.wsChapter === activeChapter;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  for (const meta of document.querySelectorAll<HTMLElement>("[data-ws-meta]")) {
    meta.hidden = meta.dataset.wsMeta !== activeChapter;
  }
  document
    .getElementById("ws-demo-viewport")
    ?.setAttribute("aria-labelledby", `ws-tab-${activeChapter}`);
}

function syncSidebarHighlight(id: DemoViewId): void {
  const rows = document.querySelectorAll<HTMLButtonElement>("[data-sidebar-row]");
  const selected = document.querySelector<HTMLButtonElement>("[data-sidebar-row].is-selected");
  if (id === "viewer") {
    const currentFile = document.querySelector<HTMLElement>("[data-viewer-name]")?.textContent;
    for (const row of rows) {
      row.classList.toggle(
        "is-selected",
        Boolean(currentFile) && row.dataset.openFile === currentFile,
      );
    }
    return;
  }
  if (id === "workspace" && selected?.dataset.jumpView !== "workspace") {
    for (const row of rows) {
      row.classList.toggle("is-selected", row.dataset.sidebarView === "workspace");
    }
  }
}

function initPaneFocus(selectView: (id: DemoViewId) => void): void {
  const focusPane = (paneId: string): void => {
    for (const pane of document.querySelectorAll<HTMLElement>("[data-pane-card]")) {
      pane.classList.toggle("is-focused", pane.dataset.paneCard === paneId);
    }
  };

  for (const pane of document.querySelectorAll<HTMLElement>("[data-pane-card]")) {
    pane.addEventListener("click", () => {
      const id = pane.dataset.paneCard;
      if (id) focusPane(id);
    });
  }

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-jump-view]")) {
    btn.addEventListener("click", () => {
      const view = btn.dataset.jumpView as DemoViewId | undefined;
      if (view) selectView(view);
      if (btn.dataset.focusPane) focusPane(btn.dataset.focusPane);
    });
  }
}

function initPortToggle(selectView: (id: DemoViewId) => void): void {
  const btn = document.querySelector<HTMLButtonElement>("[data-port-toggle]");
  const toast = document.querySelector<HTMLElement>("[data-port-toast]");
  if (!btn || !toast) return;

  btn.addEventListener("click", () => {
    selectView("browser");
    toast.hidden = true;
  });
}

function initClaudeApproval(): void {
  const approveBtn = document.querySelector<HTMLButtonElement>("[data-approve-claude]");
  const promptBox = document.querySelector<HTMLElement>("[data-claude-prompt]");
  const approvedOut = document.querySelector<HTMLElement>("[data-claude-approved]");
  const dot = document.querySelector<HTMLElement>("[data-claude-dot]");
  if (!approveBtn || !promptBox || !approvedOut) return;

  approveBtn.addEventListener("click", () => {
    promptBox.hidden = true;
    approvedOut.hidden = false;
    dot?.classList.remove("is-needs");
    dot?.classList.add("is-finished");
    toggleHidden("[data-sidebar-needs-group]", true);
    toggleHidden("[data-sidebar-claude-done]", false);
    toggleHidden("[data-agents-needs-group]", true);
    toggleHidden("[data-agents-claude-done]", false);
    const doneCount = document.querySelector<HTMLElement>("[data-agents-done-count]");
    if (doneCount) doneCount.textContent = "2";
  });
}

function initAgentsControls(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>("[data-agents-sort]");
  const groups = document.querySelectorAll<HTMLElement>("[data-agents-groups]");

  for (const btn of buttons) {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.agentsSort;
      for (const other of buttons) other.classList.toggle("is-active", other === btn);
      for (const group of groups) group.hidden = group.dataset.agentsGroups !== mode;
    });
  }

  const mineBtn = document.querySelector<HTMLButtonElement>("[data-agents-mine]");
  const mineCheck = document.querySelector<HTMLElement>("[data-mine-check]");
  mineBtn?.addEventListener("click", () => {
    const active = mineBtn.classList.toggle("is-active");
    mineBtn.setAttribute("aria-pressed", String(active));
    if (mineCheck) mineCheck.textContent = active ? "✓" : "";
  });
}

function initChatDrawer(): { toggle: () => void; setOpen: (open: boolean) => void } {
  const panel = document.querySelector<HTMLElement>("[data-chat-panel]");
  const badge = document.querySelector<HTMLElement>("[data-chat-badge]");
  const form = document.querySelector<HTMLFormElement>("[data-chat-form]");
  const input = document.querySelector<HTMLInputElement>("[data-chat-input]");
  const sendBtn = form?.querySelector<HTMLButtonElement>(".ych-send-circle");
  const feed = document.querySelector<HTMLElement>("[data-chat-feed]");

  const setOpen = (open: boolean): void => {
    if (!panel) return;
    panel.hidden = !open;
    if (open && badge) badge.hidden = true;
  };

  const toggle = (): void => {
    if (!panel) return;
    setOpen(panel.hidden);
    if (!panel.hidden) input?.focus();
  };

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-toggle-chat]")) {
    btn.addEventListener("click", toggle);
  }
  document.querySelector<HTMLButtonElement>("[data-expand-chat]")?.addEventListener("click", () => {
    panel?.classList.toggle("is-expanded");
  });
  input?.addEventListener("input", () => {
    sendBtn?.classList.toggle("is-ready", input.value.trim().length > 0);
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input?.value.trim();
    if (!text || !feed || !input) return;
    feed.appendChild(buildYourMessage(text));
    feed.scrollTop = feed.scrollHeight;
    input.value = "";
    sendBtn?.classList.remove("is-ready");
  });
  return { toggle, setOpen };
}

function buildYourMessage(text: string): HTMLElement {
  const row = document.createElement("div");
  row.className = "ych-msg is-yours";
  const col = document.createElement("div");
  col.className = "ych-bubble-col";
  const meta = document.createElement("div");
  meta.className = "ych-meta";
  const name = document.createElement("strong");
  name.textContent = "you";
  const time = document.createElement("span");
  time.textContent = "now";
  meta.append(name, time);
  const bubble = document.createElement("div");
  bubble.className = "ych-bubble";
  bubble.textContent = text;
  col.append(meta, bubble);
  row.append(col);
  return row;
}

function toggleHidden(selector: string, hidden: boolean): void {
  const el = document.querySelector<HTMLElement>(selector);
  if (el) el.hidden = hidden;
}
