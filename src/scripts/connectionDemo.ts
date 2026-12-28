type ConnectionPhase = "lan" | "reconnecting" | "relay";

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
  const pill = root.querySelector<HTMLElement>("[data-conn-pill]");
  const label = root.querySelector<HTMLElement>("[data-conn-label]");
  const status = root.querySelector<HTMLElement>("[data-conn-status]");
  const btn = root.querySelector<HTMLButtonElement>("[data-switch-wifi]");
  const liveLine = root.querySelector<HTMLElement>("[data-conn-server-after]");
  const agentRun = root.querySelector<HTMLElement>("[data-conn-agent-running]");
  const agentDone = root.querySelector<HTMLElement>("[data-conn-agent-done]");

  if (pill) {
    pill.dataset.state = phase;
  }
  if (label) {
    label.textContent =
      phase === "lan"
        ? "Direct LAN"
        : phase === "reconnecting"
          ? "Reconnecting…"
          : "Encrypted relay";
  }
  if (status) {
    status.textContent =
      phase === "lan"
        ? "Instant local typing"
        : phase === "reconnecting"
          ? "Switching networks — processes stay alive…"
          : "Same session. Still running.";
  }
  if (btn) {
    btn.disabled = phase === "reconnecting";
    btn.textContent =
      phase === "lan" ? "Switch Wi-Fi" : phase === "reconnecting" ? "Switching…" : "Replay";
  }
  if (liveLine) liveLine.hidden = phase !== "relay";
  if (agentRun) agentRun.hidden = phase === "relay";
  if (agentDone) agentDone.hidden = phase !== "relay";
}
