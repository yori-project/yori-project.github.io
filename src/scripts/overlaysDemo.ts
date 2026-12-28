import type { DemoViewId } from "../data/demoScenarios";
import type { DemoSessionId } from "../data/demoSessions";

const VIEW_COMMANDS: ReadonlySet<DemoViewId> = new Set([
  "workspace",
  "browser",
  "desktop",
  "changes",
  "agents",
  "viewer",
]);

function isDemoViewCommand(cmd: string | undefined): cmd is DemoViewId {
  return cmd !== undefined && VIEW_COMMANDS.has(cmd as DemoViewId);
}

export interface OverlayHandlers {
  readonly selectView: (id: DemoViewId) => void;
  readonly openSession: (id: DemoSessionId) => void;
  readonly toggleChat: () => void;
  readonly toggleSidebar: () => void;
}

export function initOverlaysDemo(handlers: OverlayHandlers): void {
  const openShare = initShareModal();
  initNewTabMenu(handlers.selectView, handlers.openSession);
  initJumpPalette(handlers, openShare);
}

function initNewTabMenu(
  selectView: (id: DemoViewId) => void,
  openSession: (id: DemoSessionId) => void,
): void {
  const trigger = document.querySelector<HTMLButtonElement>("[data-toggle-newtab]");
  const menu = document.querySelector<HTMLElement>("[data-newtab-menu]");
  if (!trigger || !menu) return;

  const setOpen = (open: boolean): void => {
    menu.hidden = !open;
    trigger.classList.toggle("is-open", open);
  };

  trigger.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(menu.hidden);
  });

  for (const row of menu.querySelectorAll<HTMLButtonElement>("[data-newtab-pick]")) {
    row.addEventListener("click", () => {
      const target = row.dataset.newtabPick as DemoViewId | undefined;
      setOpen(false);
      if (target) selectView(target);
    });
  }

  for (const row of menu.querySelectorAll<HTMLButtonElement>("[data-newtab-session]")) {
    row.addEventListener("click", () => {
      const target = row.dataset.newtabSession as DemoSessionId | undefined;
      setOpen(false);
      if (target) openSession(target);
    });
  }

  document.addEventListener("click", (event) => {
    if (!menu.hidden && !menu.contains(event.target as Node) && event.target !== trigger) {
      setOpen(false);
    }
  });
}

function initShareModal(): () => void {
  const overlay = document.querySelector<HTMLElement>("[data-share-overlay]");
  const idle = document.querySelector<HTMLElement>("[data-share-idle]");
  const live = document.querySelector<HTMLElement>("[data-share-live]");
  const makeBtn = document.querySelector<HTMLButtonElement>("[data-make-code]");

  const open = (): void => {
    if (!overlay) return;
    overlay.hidden = false;
    makeBtn?.focus();
  };
  const close = (): void => {
    if (overlay) overlay.hidden = true;
  };

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-open-share]")) {
    btn.addEventListener("click", open);
  }
  document.querySelector<HTMLButtonElement>("[data-close-share]")?.addEventListener("click", close);
  overlay?.addEventListener("click", (event) => {
    if (event.target === overlay) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && overlay && !overlay.hidden) close();
  });

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-share-opt]")) {
    btn.addEventListener("click", () => {
      const group = btn.dataset.shareOpt;
      if (!group) return;
      for (const peer of document.querySelectorAll<HTMLButtonElement>(
        `[data-share-opt="${group}"]`,
      )) {
        peer.classList.toggle("is-active", peer === btn);
      }
    });
  }

  makeBtn?.addEventListener("click", () => {
    if (idle) idle.hidden = true;
    if (live) live.hidden = false;
    makeBtn.textContent = "New code";
  });

  return open;
}

function initJumpPalette(handlers: OverlayHandlers, openShare: () => void): void {
  const overlay = document.querySelector<HTMLElement>("[data-jump-overlay]");
  const input = document.querySelector<HTMLInputElement>("[data-jump-filter]");
  const count = document.querySelector<HTMLElement>("[data-jump-count]");
  const items = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-jump-cmd]"));
  if (!overlay || !input) return;

  const visibleItems = (): HTMLButtonElement[] => items.filter((item) => !item.hidden);

  const highlight = (index: number): void => {
    const visible = visibleItems();
    visible.forEach((item, i) => item.classList.toggle("is-selected", i === index));
  };

  const close = (): void => {
    overlay.hidden = true;
    input.value = "";
    for (const item of items) item.hidden = false;
    highlight(0);
    if (count) count.textContent = `${items.length} results`;
  };

  const open = (): void => {
    overlay.hidden = false;
    highlight(0);
    input.focus();
  };

  const actions: Record<string, () => void> = {
    chat: handlers.toggleChat,
    sidebar: handlers.toggleSidebar,
    share: openShare,
    mic: () => document.querySelector<HTMLButtonElement>("[data-qa-mic]")?.click(),
  };

  const runItem = (item: HTMLButtonElement): void => {
    const cmd = item.dataset.jumpCmd;
    close();
    if (cmd && cmd in actions) {
      actions[cmd]();
    } else if (isDemoViewCommand(cmd)) {
      handlers.selectView(cmd);
    }
  };

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-open-jump]")) {
    btn.addEventListener("click", open);
  }
  document.querySelector<HTMLButtonElement>("[data-close-jump]")?.addEventListener("click", close);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) close();
  });

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    for (const item of items) {
      item.hidden = q.length > 0 && !(item.textContent?.toLowerCase().includes(q) ?? false);
    }
    const vis = visibleItems();
    highlight(0);
    if (count) count.textContent = vis.length === 1 ? "1 result" : `${vis.length} results`;
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") return close();
    const vis = visibleItems();
    if (vis.length === 0) return;
    const cur = Math.max(
      0,
      vis.findIndex((el) => el.classList.contains("is-selected")),
    );
    if (event.key === "ArrowDown") {
      event.preventDefault();
      highlight((cur + 1) % vis.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      highlight((cur - 1 + vis.length) % vis.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      runItem(vis[cur]);
    }
  });

  for (const item of items) {
    item.addEventListener("click", () => runItem(item));
  }
}
