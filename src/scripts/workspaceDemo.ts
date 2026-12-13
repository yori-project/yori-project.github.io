import type { DemoId } from "../data/demoScenarios";
import { SITE } from "../data/site";

interface GithubReleaseResponse {
  tag_name?: string;
}

export function initWorkspaceDemo(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>("[data-demo-tab]");
  const panels = document.querySelectorAll<HTMLElement>("[data-demo-panel]");
  const caption = document.querySelector<HTMLElement>("[data-demo-caption]");

  const select = (id: DemoId): void => {
    for (const btn of buttons) {
      const active = btn.dataset.demoTab === id;
      btn.setAttribute("aria-selected", String(active));
      btn.classList.toggle("is-active", active);
      if (active && caption && btn.dataset.demoCaption) {
        caption.textContent = btn.dataset.demoCaption;
      }
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.demoPanel !== id;
    }
  };

  for (const btn of buttons) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.demoTab as DemoId | undefined;
      if (id) select(id);
    });
  }

  initPortChips();
  initHandoverToggle();
  initCopyButtons();
  void hydrateLatestRelease();
}

function initPortChips(): void {
  const toast = document.querySelector<HTMLElement>("[data-port-toast]");
  const chips = document.querySelectorAll<HTMLButtonElement>("[data-port-chip]");
  for (const chip of chips) {
    chip.addEventListener("click", () => {
      if (!toast) return;
      const label = chip.dataset.portChip ?? "";
      toast.textContent = `Opened ${label} in your browser over isolated QUIC stream`;
      toast.classList.add("is-shown");
    });
  }
}

function initHandoverToggle(): void {
  const button = document.querySelector<HTMLButtonElement>("[data-handover-btn]");
  const badge = document.querySelector<HTMLElement>("[data-driver-badge]");
  const ring = document.querySelector<HTMLElement>("[data-shared-pane]");
  if (!button || !badge || !ring) return;

  let youDrive = true;
  button.addEventListener("click", () => {
    youDrive = !youDrive;
    badge.textContent = youDrive ? "You drive" : "Maya drives";
    button.textContent = youDrive ? "Hand over to Maya" : "Take control";
    ring.classList.toggle("is-watching", !youDrive);
  });
}

function initCopyButtons(): void {
  const copyButtons = document.querySelectorAll<HTMLButtonElement>("[data-copy]");
  for (const btn of copyButtons) {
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
        // Clipboard access may be denied in non-secure contexts; ignore cleanly.
      }
    });
  }
}

async function hydrateLatestRelease(): Promise<void> {
  try {
    const res = await fetch("https://api.github.com/repos/yori-project/yori/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return;
    const data = (await res.json()) as GithubReleaseResponse;
    const tag = data.tag_name;
    if (!tag || !/^v\d+\.\d+\.\d+/.test(tag)) return;

    for (const el of document.querySelectorAll<HTMLElement>("[data-latest-version]")) {
      el.textContent = tag;
    }
    for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-release-asset]")) {
      const asset = link.dataset.releaseAsset;
      if (asset) {
        link.href = `${SITE.appRepo}/releases/download/${tag}/${asset}`;
      }
    }
  } catch {
    // Keep static fallback release links intact if offline or rate-limited.
  }
}
