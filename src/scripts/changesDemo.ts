import { DEMO_DIFF_FILES } from "../data/demoScenarios";

export function initChangesDemo(): void {
  const staged = new Set<string>(
    DEMO_DIFF_FILES.filter((file) => file.initiallyStaged).map((file) => file.id),
  );
  let activeFileId = "retry";

  const render = (): void => {
    syncFileBuckets(staged, activeFileId);
    syncCommitButton(staged.size);
    syncActiveDiff(activeFileId, staged.has(activeFileId));
  };

  bindFileSelection((id) => {
    activeFileId = id;
    render();
  });
  bindStageToggles(staged, () => activeFileId, render);
  bindDiffControls();
  bindCommitForm(staged, render);
  render();
}

function syncFileBuckets(staged: Set<string>, activeFileId: string): void {
  const rows = document.querySelectorAll<HTMLElement>("[data-file-row]");
  for (const row of rows) {
    const id = row.dataset.fileRow ?? "";
    const isStaged = staged.has(id);
    const bucket = row.dataset.rowBucket;
    row.hidden = bucket === "staged" ? !isStaged : isStaged;
    row.classList.toggle("is-selected", id === activeFileId);
  }
  setText("[data-staged-count]", String(staged.size));
  setText("[data-unstaged-count]", String(DEMO_DIFF_FILES.length - staged.size));
}

function syncCommitButton(stagedCount: number): void {
  const btn = document.querySelector<HTMLButtonElement>("[data-commit-btn]");
  if (!btn) return;
  btn.disabled = stagedCount === 0;
  const noun = stagedCount === 1 ? "file" : "files";
  btn.textContent =
    stagedCount === 0 ? "Stage a file to commit" : `Commit ${stagedCount} staged ${noun}`;
}

function syncActiveDiff(activeFileId: string, isStaged: boolean): void {
  const file = DEMO_DIFF_FILES.find((item) => item.id === activeFileId);
  if (!file) return;
  setText("[data-active-file-path]", file.path);
  setText("[data-active-file-add]", `+${file.added}`);
  setText("[data-active-file-del]", `−${file.removed}`);
  for (const diff of document.querySelectorAll<HTMLElement>("[data-file-diff]")) {
    diff.hidden = diff.dataset.fileDiff !== activeFileId;
  }
  const stageBtn = document.querySelector<HTMLButtonElement>("[data-stage-active-file]");
  if (stageBtn) {
    stageBtn.textContent = isStaged ? "Unstage file" : "Stage file";
  }
}

function bindFileSelection(onSelect: (id: string) => void): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-select-file]")) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.selectFile;
      if (id) onSelect(id);
    });
  }
}

function bindStageToggles(staged: Set<string>, getActive: () => string, render: () => void): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-toggle-stage]")) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggleStage;
      if (!id) return;
      toggleId(staged, id);
      render();
    });
  }
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-stage-active-file]")) {
    btn.addEventListener("click", () => {
      toggleId(staged, getActive());
      render();
    });
  }
  document.querySelector<HTMLButtonElement>("[data-stage-all]")?.addEventListener("click", () => {
    for (const file of DEMO_DIFF_FILES) staged.add(file.id);
    render();
  });
  document.querySelector<HTMLButtonElement>("[data-unstage-all]")?.addEventListener("click", () => {
    staged.clear();
    render();
  });
}

function bindDiffControls(): void {
  const modeButtons = document.querySelectorAll<HTMLButtonElement>("[data-diff-mode]");
  for (const btn of modeButtons) {
    btn.addEventListener("click", () => {
      const split = btn.dataset.diffMode === "split";
      for (const other of modeButtons) {
        other.classList.toggle("is-active", other === btn);
      }
      for (const block of document.querySelectorAll<HTMLElement>("[data-unified-lines]")) {
        block.hidden = split;
      }
      for (const block of document.querySelectorAll<HTMLElement>("[data-split-lines]")) {
        block.hidden = !split;
      }
    });
  }

  const scopeButtons = document.querySelectorAll<HTMLButtonElement>("[data-diff-scope]");
  for (const btn of scopeButtons) {
    btn.addEventListener("click", () => {
      for (const other of scopeButtons) {
        other.classList.toggle("is-active", other === btn);
      }
    });
  }
}

function bindCommitForm(staged: Set<string>, render: () => void): void {
  const form = document.querySelector<HTMLFormElement>("[data-commit-form]");
  const input = document.querySelector<HTMLInputElement>("[data-commit-input]");
  const status = document.querySelector<HTMLElement>("[data-commit-status]");
  if (!form || !input || !status) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (staged.size === 0) return;
    const count = staged.size;
    const msg = input.value.trim() || "Update billing retries";
    staged.clear();
    render();
    status.textContent = `✓ Committed ${count} ${count === 1 ? "file" : "files"} on feat/billing — "${msg}"`;
    status.hidden = false;
  });
}

function toggleId(set: Set<string>, id: string): void {
  if (set.has(id)) {
    set.delete(id);
  } else {
    set.add(id);
  }
}

function setText(selector: string, text: string): void {
  const el = document.querySelector<HTMLElement>(selector);
  if (el) el.textContent = text;
}
