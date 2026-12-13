export function initSidebarDemo(): () => void {
  const toggleSidebar = bindSidebarRail();
  bindSidebarSelection();
  bindPinGroups();
  bindMachineFolders();
  bindPinFiles();
  bindFolderNodes();
  bindPinActions();
  return toggleSidebar;
}

function bindSidebarRail(): () => void {
  const win = document.querySelector<HTMLElement>("[data-yori-window]");
  const full = document.querySelector<HTMLElement>("[data-sidebar-full]");
  const rail = document.querySelector<HTMLElement>("[data-sidebar-rail]");

  const toggle = (): void => {
    if (!win || !full || !rail) return;
    const collapsed = win.classList.toggle("is-sidebar-collapsed");
    full.hidden = collapsed;
    rail.hidden = !collapsed;
  };

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-toggle-sidebar]")) {
    btn.addEventListener("click", toggle);
  }
  return toggle;
}

function bindSidebarSelection(): void {
  const rows = document.querySelectorAll<HTMLButtonElement>("[data-sidebar-row]");
  for (const row of rows) {
    row.addEventListener("click", () => {
      for (const other of rows) {
        other.classList.toggle("is-selected", other === row);
      }
    });
  }
}

function bindPinGroups(): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-toggle-pin-group]")) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.togglePinGroup;
      if (!id) return;
      const body = document.querySelector<HTMLElement>(`[data-pin-group-body="${id}"]`);
      if (body) body.hidden = !body.hidden;
    });
  }
}

function bindMachineFolders(): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-toggle-machine-folders]")) {
    btn.addEventListener("click", () => {
      const machine = btn.dataset.toggleMachineFolders;
      if (!machine) return;
      const browser = document.querySelector<HTMLElement>(`[data-machine-folders="${machine}"]`);
      const eye = document.querySelector<HTMLButtonElement>(`[data-toggle-hidden="${machine}"]`);
      if (!browser) return;
      const open = browser.hidden;
      browser.hidden = !open;
      btn.classList.toggle("is-active", open);
      if (eye) eye.hidden = !open;
    });
  }

  for (const eye of document.querySelectorAll<HTMLButtonElement>("[data-toggle-hidden]")) {
    eye.addEventListener("click", () => {
      const showHidden = eye.classList.toggle("is-active");
      for (const el of document.querySelectorAll<HTMLElement>("[data-hidden-entry]")) {
        el.hidden = !showHidden;
      }
    });
  }
}

function bindPinFiles(): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-toggle-pin-files]")) {
    btn.addEventListener("click", () => {
      const pin = btn.dataset.togglePinFiles;
      if (!pin) return;
      const panel = document.querySelector<HTMLElement>(`[data-pin-files="${pin}"]`);
      if (panel) panel.hidden = !panel.hidden;
    });
  }
}

function bindFolderNodes(): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-toggle-folder]")) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggleFolder;
      if (!id) return;
      const list = document.querySelector<HTMLElement>(`[data-folder-children="${id}"]`);
      const chev = document.querySelector<HTMLElement>(`[data-folder-chev="${id}"]`);
      if (!list) return;
      const open = list.hidden;
      list.hidden = !open;
      chev?.classList.toggle("is-open", open);
    });
  }
}

function bindPinActions(): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-pin-folder]")) {
    btn.addEventListener("click", () => {
      const name = btn.dataset.pinFolder;
      if (!name) return;
      const block = document.querySelector<HTMLElement>(`[data-pin-block="${name}"]`);
      if (!block) return;
      block.hidden = !block.hidden;
      btn.classList.toggle("is-pinned", !block.hidden);
    });
  }
}
