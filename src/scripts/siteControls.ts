import { initDownloads } from "./downloads";

export function initSiteControls(): void {
  initDownloads();
  initCopyButtons();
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
