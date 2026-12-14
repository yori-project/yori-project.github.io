import type { DemoViewId } from "../data/demoScenarios";
import { initChangesDemo } from "./changesDemo";
import { initGlobeCanvas } from "./globeCanvas";
import { initOverlaysDemo } from "./overlaysDemo";
import { initPairingDemo, type PairingController } from "./pairingDemo";
import { initSessionViewerDemo } from "./sessionViewerDemo";
import { initSidebarDemo } from "./sidebarDemo";

interface GithubReleaseAsset {
  name?: string;
  browser_download_url?: string;
}

interface GithubReleaseResponse {
  tag_name?: string;
  assets?: GithubReleaseAsset[];
}

const VIEW_TO_GROUP: Record<DemoViewId, string> = {
  workspace: "acme-api",
  pairing: "acme-api",
  changes: "acme-api",
  session: "session",
  viewer: "files",
  agents: "agents",
};

export function initWorkspaceDemo(): void {
  let pairing: PairingController | undefined;
  const selectView = initViewSwitcher((id) => pairing?.setActive(id === "pairing"));
  const toggleSidebar = initSidebarDemo();
  const { toggle: toggleChat, setOpen: setChatOpen } = initChatDrawer();
  pairing = initPairingDemo(selectView, setChatOpen);
  const { openSession } = initSessionViewerDemo(selectView);
  initPaneFocus(selectView);
  initOverlaysDemo({ selectView, openSession, toggleChat, toggleSidebar });
  initPortToggle();
  initClaudeApproval();
  initAgentsControls();
  initChangesDemo();
  initGlobeCanvas();
  initCopyButtons();
  void hydrateLatestRelease();
}

function initViewSwitcher(onViewChange: (id: DemoViewId) => void): (id: DemoViewId) => void {
  const tabs = document.querySelectorAll<HTMLButtonElement>("[data-demo-tab]");
  const mirrors = document.querySelectorAll<HTMLButtonElement>("[data-demo-tab-mirror]");
  const groups = document.querySelectorAll<HTMLElement>("[data-tab-group]");
  const panels = document.querySelectorAll<HTMLElement>("[data-demo-panel]");

  const selectView = (id: DemoViewId): void => {
    const activeTabId: DemoViewId = id === "session" ? "workspace" : id;
    const panelId: DemoViewId = id === "pairing" ? "workspace" : id;
    for (const btn of tabs) {
      const active = btn.dataset.demoTab === activeTabId;
      btn.setAttribute("aria-selected", String(active));
      btn.classList.toggle("is-active", active);
    }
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
    syncSidebarHighlight(panelId);
    onViewChange(id);
  };

  for (const btn of tabs) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.demoTab as DemoViewId | undefined;
      if (id) selectView(id);
    });
  }
  for (const btn of mirrors) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.demoTabMirror as DemoViewId | undefined;
      if (id) selectView(id);
    });
  }
  return selectView;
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

function initPortToggle(): void {
  const btn = document.querySelector<HTMLButtonElement>("[data-port-toggle]");
  const toast = document.querySelector<HTMLElement>("[data-port-toast]");
  if (!btn || !toast) return;

  let forwarded = true;
  btn.addEventListener("click", () => {
    forwarded = !forwarded;
    btn.classList.toggle("is-forwarded", forwarded);
    btn.textContent = forwarded ? "8080 → 8080 ↗" : "8080 ↗";
    toast.textContent = forwarded
      ? "Opened http://localhost:8080 in your browser (encrypted tunnel active)"
      : "Stopped forwarding dev-box:8080";
    toast.hidden = false;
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
      for (const other of buttons) {
        other.classList.toggle("is-active", other === btn);
      }
      for (const group of groups) {
        group.hidden = group.dataset.agentsGroups !== mode;
      }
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

function initCopyButtons(): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        const original = btn.textContent;
        btn.textContent = "Copied";
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      } catch {
        // Ignore clipboard errors on non-secure origins.
      }
    });
  }
}

function indexReleaseAssets(assets: readonly GithubReleaseAsset[]): Map<string, string> {
  const byName = new Map<string, string>();
  for (const item of assets) {
    if (item.name && item.browser_download_url) {
      byName.set(item.name, item.browser_download_url);
    }
  }
  return byName;
}

function applyReleaseAssets(tag: string, assetsByName: ReadonlyMap<string, string>): void {
  for (const el of document.querySelectorAll<HTMLElement>("[data-latest-version]")) {
    el.textContent = tag;
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-release-asset]")) {
    const asset = link.dataset.releaseAsset;
    const directUrl = asset ? assetsByName.get(asset) : undefined;
    if (directUrl) {
      link.href = directUrl;
    }
  }
}

async function hydrateLatestRelease(): Promise<void> {
  try {
    const res = await fetch("https://api.github.com/repos/yori-project/yori/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return;
    const data = (await res.json()) as GithubReleaseResponse;
    if (!data.tag_name || !/^v\d+\.\d+\.\d+/.test(data.tag_name)) return;
    applyReleaseAssets(data.tag_name, indexReleaseAssets(data.assets ?? []));
  } catch {
    // Keep static fallback release links intact if offline.
  }
}
