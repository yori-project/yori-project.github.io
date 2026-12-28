import type { DemoViewId } from "../data/demoScenarios";

const BROWSER_URLS: Record<string, string> = {
  billing: "http://localhost:8080/billing",
  docs: "http://localhost:8080/docs",
};

export function initBrowserDesktopDemo(selectView: (id: DemoViewId) => void): void {
  initBrowserTabs();
  initBrowserActions();
  initDesktopScale();
  initQuickActions(selectView);
}

function initBrowserTabs(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>("[data-browser-tab]");
  const pages = document.querySelectorAll<HTMLElement>("[data-browser-page]");
  const urlInput = document.querySelector<HTMLInputElement>("[data-browser-url]");

  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      const target = tab.dataset.browserTab ?? "billing";
      for (const peer of tabs) {
        const active = peer === tab;
        peer.classList.toggle("is-active", active);
        peer.setAttribute("aria-selected", String(active));
      }
      for (const page of pages) {
        page.hidden = page.dataset.browserPage !== target;
      }
      if (urlInput && BROWSER_URLS[target]) {
        urlInput.value = BROWSER_URLS[target];
      }
    });
  }
}

function initBrowserActions(): void {
  const cdpBtn = document.querySelector<HTMLButtonElement>("[data-toggle-cdp]");
  const cdpBanner = document.querySelector<HTMLElement>("[data-cdp-banner]");
  cdpBtn?.addEventListener("click", () => {
    const active = cdpBtn.classList.toggle("is-active");
    cdpBtn.setAttribute("aria-pressed", String(active));
    if (cdpBanner) cdpBanner.hidden = !active;
  });

  const sendBtn = document.querySelector<HTMLButtonElement>("[data-browser-send-invoice]");
  const list = document.querySelector<HTMLElement>("[data-invoice-list]");
  let nextInvoice = 96;
  sendBtn?.addEventListener("click", () => {
    if (!list) return;
    list.appendChild(buildInvoiceRow(nextInvoice));
    nextInvoice += 1;
  });
}

function buildInvoiceRow(num: number): HTMLElement {
  const row = document.createElement("div");
  row.className = "yb-tr";

  const code = document.createElement("code");
  code.textContent = `INV-00${num}`;
  const customer = document.createElement("span");
  customer.textContent = "acme.test";
  const status = document.createElement("span");
  status.className = "yb-status is-ok";
  status.textContent = "201 Paid";
  const latency = document.createElement("span");
  latency.textContent = "34 ms";

  row.append(code, customer, status, latency);
  return row;
}

function initDesktopScale(): void {
  const btn = document.querySelector<HTMLButtonElement>("[data-desktop-scale]");
  const stage = document.querySelector<HTMLElement>("[data-desktop-stage]");
  btn?.addEventListener("click", () => {
    const fit = btn.classList.toggle("is-active");
    btn.setAttribute("aria-pressed", String(fit));
    btn.textContent = fit ? "Fit" : "1:1";
    stage?.classList.toggle("is-native-scale", !fit);
  });
}

function initQuickActions(selectView: (id: DemoViewId) => void): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-qa-view]")) {
    btn.addEventListener("click", () => {
      const target = btn.dataset.qaView as DemoViewId | undefined;
      if (target) selectView(target);
    });
  }

  const micBtn = document.querySelector<HTMLButtonElement>("[data-qa-mic]");
  micBtn?.addEventListener("click", () => {
    const live = micBtn.classList.toggle("is-mic-live");
    micBtn.setAttribute("aria-pressed", String(live));
    micBtn.title = live
      ? "Microphone pass-through live to paired machine (click to mute)"
      : "Quick Action: Toggle microphone pass-through to any paired machine";
  });
}
