import type { DemoViewId } from "../data/demoScenarios";

export interface PairingController {
  readonly setActive: (active: boolean) => void;
}

export function initPairingDemo(
  selectView: (id: DemoViewId) => void,
  setChatOpen: (open: boolean) => void,
): PairingController {
  let driver: "maya" | "you" = "maya";
  let pairingOn = false;

  const split = document.querySelector<HTMLElement>('[data-demo-panel="workspace"]');
  const serverPane = document.querySelector<HTMLElement>('[data-pane-card="server"]');
  const claudePane = document.querySelector<HTMLElement>('[data-pane-card="claude"]');
  const driverPill = document.querySelector<HTMLElement>("[data-driver-pill]");
  const avatars = document.querySelector<HTMLElement>("[data-pane-avatars]");

  const renderDriver = (): void => {
    const isMaya = driver === "maya";
    syncDriverIndicators(isMaya);
    claudePane?.classList.toggle("is-shared-maya", pairingOn && isMaya);
    claudePane?.classList.toggle("is-shared-you", pairingOn && !isMaya);
  };

  const setActive = (active: boolean): void => {
    pairingOn = active;
    split?.classList.toggle("is-single", active);
    if (serverPane) serverPane.hidden = active;
    if (driverPill) driverPill.hidden = !active;
    if (avatars) avatars.hidden = !active;
    setChatOpen(active);
    renderDriver();
  };

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-toggle-driver]")) {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      driver = driver === "maya" ? "you" : "maya";
      renderDriver();
    });
  }

  for (const btn of document.querySelectorAll<HTMLElement>("[data-try-pairing]")) {
    btn.addEventListener("click", () => {
      selectView("pairing");
      document
        .querySelector<HTMLElement>("[data-yori-window]")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  renderDriver();
  return { setActive };
}

function syncDriverIndicators(isMaya: boolean): void {
  for (const dot of document.querySelectorAll<HTMLElement>("[data-driver-dot]")) {
    dot.classList.toggle("is-maya", isMaya);
    dot.classList.toggle("is-you", !isMaya);
  }
  for (const label of document.querySelectorAll<HTMLElement>("[data-driver-text]")) {
    label.textContent = isMaya ? "maya drives" : "you drive";
  }
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-toggle-driver]")) {
    btn.textContent = isMaya ? "Take" : "Hand back";
  }
}
