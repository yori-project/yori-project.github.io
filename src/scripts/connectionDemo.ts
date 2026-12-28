type ConnectionPhase = "lan" | "reconnecting" | "relay";

interface PhaseCopy {
  readonly pill: string;
  readonly status: string;
  readonly button: string;
}

const PHASE_COPY: Record<ConnectionPhase, PhaseCopy> = {
  lan: {
    pill: "Direct LAN",
    status: "Instant local typing",
    button: "Switch Wi-Fi",
  },
  reconnecting: {
    pill: "Reconnecting…",
    status: "Switching networks — processes stay alive…",
    button: "Switching…",
  },
  relay: {
    pill: "Encrypted relay",
    status: "Same session. Still running.",
    button: "Replay",
  },
};

export function initConnectionDemo(): void {
  const root = document.querySelector<HTMLElement>("[data-connection-demo]");
  if (!root) return;

  const btn = root.querySelector<HTMLButtonElement>("[data-switch-wifi]");
  if (!btn) return;

  let phase: ConnectionPhase = "lan";
  let timers: number[] = [];

  const clearTimers = (): void => {
    for (const id of timers) window.clearTimeout(id);
    timers = [];
  };

  const applyPhase = (next: ConnectionPhase): void => {
    phase = next;
    renderConnectionState(root, next);
  };

  const runSimulation = (): void => {
    clearTimers();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      applyPhase("relay");
      return;
    }
    applyPhase("reconnecting");
    timers.push(window.setTimeout(() => applyPhase("relay"), 850));
  };

  btn.addEventListener("click", () => {
    if (phase === "reconnecting") return;
    if (phase === "relay") {
      clearTimers();
      applyPhase("lan");
      timers.push(window.setTimeout(runSimulation, 140));
      return;
    }
    runSimulation();
  });
}

function renderConnectionState(root: HTMLElement, phase: ConnectionPhase): void {
  const copy = PHASE_COPY[phase];
  const pill = root.querySelector<HTMLElement>("[data-conn-pill]");
  if (pill) pill.dataset.state = phase;

  setText(root, "[data-conn-label]", copy.pill);
  setText(root, "[data-conn-status]", copy.status);

  const btn = root.querySelector<HTMLButtonElement>("[data-switch-wifi]");
  if (btn) {
    btn.disabled = phase === "reconnecting";
    btn.textContent = copy.button;
  }

  const isRelay = phase === "relay";
  setHidden(root, "[data-conn-server-after]", !isRelay);
  setHidden(root, "[data-conn-agent-running]", isRelay);
  setHidden(root, "[data-conn-agent-done]", !isRelay);
}

function setText(root: HTMLElement, selector: string, text: string): void {
  const el = root.querySelector<HTMLElement>(selector);
  if (el) el.textContent = text;
}

function setHidden(root: HTMLElement, selector: string, hidden: boolean): void {
  const el = root.querySelector<HTMLElement>(selector);
  if (el) el.hidden = hidden;
}
