import { AGENT_TOOLS, type AgentToolId } from "../../data/agentKit";
import {
  INITIAL_AGENT_KIT_STATE,
  reduceAgentKitState,
  type AgentKitEvent,
  type AgentKitState,
} from "./agentKitState";

const TOOL_BY_ID: Record<AgentToolId, (typeof AGENT_TOOLS)[number]> = {
  file: AGENT_TOOLS[0],
  changes: AGENT_TOOLS[1],
  browser: AGENT_TOOLS[2],
};

export function initAgentKitDemo(): void {
  const root = document.querySelector<HTMLElement>("[data-agent-kit]");
  if (!root) return;

  let state: AgentKitState = INITIAL_AGENT_KIT_STATE;
  let timers: number[] = [];

  const clearTimers = (): void => {
    for (const id of timers) window.clearTimeout(id);
    timers = [];
  };

  const schedule = (fn: () => void, ms: number): void => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      fn();
      return;
    }
    timers.push(window.setTimeout(fn, ms));
  };

  const dispatch = (event: AgentKitEvent): void => {
    state = reduceAgentKitState(state, event);
    renderAgentKit(root, state);
  };

  const triggerTool = (tool: AgentToolId): void => {
    clearTimers();
    dispatch({ type: "select_tool", tool });
    if (tool === "file" || tool === "changes") {
      schedule(() => dispatch({ type: "ready" }), 320);
    }
  };

  const startBrowserDrive = (): void => {
    clearTimers();
    dispatch({ type: "allow_browser" });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setBrowserStep(root, 2);
      return;
    }
    setBrowserStep(root, 0);
    timers.push(window.setTimeout(() => setBrowserStep(root, 1), 650));
    timers.push(window.setTimeout(() => setBrowserStep(root, 2), 1600));
    timers.push(window.setTimeout(() => dispatch({ type: "complete_browser" }), 4200));
  };

  bindAgentKitEvents(root, triggerTool, startBrowserDrive, (event) => {
    clearTimers();
    dispatch(event);
  });
  initAgentListExpand(root);
  renderAgentKit(root, state);
}

function bindAgentKitEvents(
  root: HTMLElement,
  onTool: (tool: AgentToolId) => void,
  onAllow: () => void,
  onAction: (event: AgentKitEvent) => void,
): void {
  for (const btn of root.querySelectorAll<HTMLButtonElement>("[data-ak-tool]")) {
    btn.addEventListener("click", () => {
      const tool = btn.dataset.akTool as AgentToolId | undefined;
      if (tool) onTool(tool);
    });
  }
  root.querySelector<HTMLButtonElement>("[data-ak-allow]")?.addEventListener("click", onAllow);
  root
    .querySelector<HTMLButtonElement>("[data-ak-deny]")
    ?.addEventListener("click", () => onAction({ type: "deny_browser" }));
  root
    .querySelector<HTMLButtonElement>("[data-ak-stop]")
    ?.addEventListener("click", () => onAction({ type: "stop_browser" }));
  for (const btn of root.querySelectorAll<HTMLButtonElement>("[data-ak-retry]")) {
    btn.addEventListener("click", () => onAction({ type: "retry_browser" }));
  }
}

function initAgentListExpand(root: HTMLElement): void {
  const toggle = root.querySelector<HTMLButtonElement>("[data-ak-more-agents]");
  const extras = root.querySelectorAll<HTMLElement>("[data-ak-extra-agent]");
  toggle?.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    const next = !expanded;
    toggle.setAttribute("aria-expanded", String(next));
    toggle.textContent = next ? "Show fewer" : `+${extras.length} more`;
    for (const item of extras) item.hidden = !next;
  });
}

function renderAgentKit(root: HTMLElement, state: AgentKitState): void {
  for (const btn of root.querySelectorAll<HTMLButtonElement>("[data-ak-tool]")) {
    const active = btn.dataset.akTool === state.view;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  }
  for (const pane of root.querySelectorAll<HTMLElement>("[data-ak-pane]")) {
    pane.hidden = pane.dataset.akPane !== state.view;
  }

  const filePane = root.querySelector<HTMLElement>('[data-ak-pane="file"]');
  filePane?.classList.toggle("is-highlighted", state.view === "file" && state.phase === "ready");
  const changesPane = root.querySelector<HTMLElement>('[data-ak-pane="changes"]');
  changesPane?.classList.toggle(
    "is-highlighted",
    state.view === "changes" && state.phase === "ready",
  );

  if (state.view === "browser") {
    renderBrowserPhase(root, state.phase);
  }
  renderStatusFooter(root, state);
}

function renderBrowserPhase(
  root: HTMLElement,
  phase: Extract<AgentKitState, { view: "browser" }>["phase"],
): void {
  const show = (selector: string, visible: boolean): void => {
    const el = root.querySelector<HTMLElement>(selector);
    if (el) el.hidden = !visible;
  };
  show("[data-ak-browser-consent]", phase === "requesting");
  show("[data-ak-browser-denied]", phase === "denied");
  show(
    "[data-ak-browser-live]",
    phase === "driving" || phase === "stopped" || phase === "complete",
  );
  show("[data-ak-driving-bar]", phase === "driving");
  show("[data-ak-stopped-bar]", phase === "stopped");
  show("[data-ak-complete-bar]", phase === "complete");

  const ring = root.querySelector<HTMLElement>("[data-ak-inspect-target]");
  ring?.classList.toggle("is-inspected", phase === "driving" || phase === "complete");
}

function setBrowserStep(root: HTMLElement, step: number): void {
  const domLine = root.querySelector<HTMLElement>("[data-ak-mcp-dom]");
  const netLine = root.querySelector<HTMLElement>("[data-ak-mcp-net]");
  if (domLine) domLine.hidden = step < 1;
  if (netLine) netLine.hidden = step < 2;
}

function renderStatusFooter(root: HTMLElement, state: AgentKitState): void {
  const statusEl = root.querySelector<HTMLElement>("[data-ak-status]");
  const captionEl = root.querySelector<HTMLElement>("[data-ak-caption]");
  const spec = TOOL_BY_ID[state.view];
  if (captionEl) captionEl.textContent = spec.caption;
  if (!statusEl) return;

  statusEl.dataset.tone = statusTone(state);
  statusEl.textContent = statusMessage(state, spec.statusDone);
}

function statusTone(state: AgentKitState): "ok" | "warn" | "neutral" {
  if (state.view === "browser") {
    if (state.phase === "requesting" || state.phase === "driving") return "warn";
    if (state.phase === "complete") return "ok";
    return "neutral";
  }
  return state.phase === "ready" ? "ok" : "neutral";
}

function statusMessage(state: AgentKitState, doneText: string): string {
  if (state.view !== "browser") {
    return state.phase === "ready" ? `✓ ${doneText}` : "Opening beside terminal…";
  }
  if (state.phase === "requesting") {
    return "Waiting for your permission before launching isolated browser inspection.";
  }
  if (state.phase === "denied") {
    return "Browser access denied. No inspection occurred.";
  }
  if (state.phase === "driving") {
    return "● Claude Code is driving the isolated Chromium pane — click Stop at any time.";
  }
  if (state.phase === "stopped") {
    return "Agent stopped immediately. Browser remains open for manual inspection.";
  }
  return `✓ ${doneText}`;
}
