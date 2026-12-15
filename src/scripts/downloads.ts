import {
  DEFAULT_DOWNLOAD_ID,
  detectDownloadFromHints,
  getDownloadById,
  resolveDownloadId,
  type DownloadId,
  type DownloadOs,
  type DownloadTarget,
  type LinuxArch,
  type LinuxFormat,
} from "../data/downloads";

interface GithubReleaseAsset {
  name?: string;
  browser_download_url?: string;
}

interface GithubReleaseResponse {
  tag_name?: string;
  assets?: GithubReleaseAsset[];
}

interface NavigatorUAData {
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string; platform?: string }>;
}

const RELEASE_API = "https://api.github.com/repos/yori-project/yori/releases/latest";

export function initDownloads(): void {
  const assetsByName = new Map<string, string>();
  let activeId: DownloadId = DEFAULT_DOWNLOAD_ID;
  let lastLinuxFormat: LinuxFormat = "deb";
  let lastLinuxArch: LinuxArch = "x86_64";

  const urlFor = (target: DownloadTarget): string =>
    assetsByName.get(target.asset) ?? target.fallbackUrl;

  const render = (): void => {
    const target = getDownloadById(activeId);
    if (target.os === "linux") {
      lastLinuxFormat = target.format === "rpm" ? "rpm" : "deb";
      lastLinuxArch = target.arch;
    }
    syncPrimaryLinks(target, urlFor(target));
    syncMenuRows(target, lastLinuxArch, urlFor);
    syncInstallControls(target, lastLinuxFormat, lastLinuxArch);
  };

  const select = (id: DownloadId): void => {
    activeId = id;
    render();
  };

  bindMenuDropdown(() => lastLinuxArch, select);
  bindInstallControls(
    () => lastLinuxFormat,
    () => lastLinuxArch,
    select,
  );
  render();

  void detectVisitorDownload().then((detected) => {
    select(detected);
  });
  void hydrateReleaseAssets(assetsByName, render);
}

async function detectVisitorDownload(): Promise<DownloadId> {
  const nav = navigator as Navigator & { userAgentData?: NavigatorUAData };
  let platformHint = nav.userAgentData?.platform ?? "";
  let archHint = "";
  try {
    const entropy = await nav.userAgentData?.getHighEntropyValues?.(["platform", "architecture"]);
    if (entropy?.platform) platformHint = entropy.platform;
    if (entropy?.architecture) archHint = entropy.architecture;
  } catch {
    // Fall back to standard platform/userAgent strings.
  }
  return detectDownloadFromHints(platformHint, navigator.userAgent ?? "", archHint);
}

async function hydrateReleaseAssets(
  assetsByName: Map<string, string>,
  onUpdated: () => void,
): Promise<void> {
  try {
    const res = await fetch(RELEASE_API, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) return;
    const data = (await res.json()) as GithubReleaseResponse;
    if (!data.tag_name || !/^v\d+\.\d+\.\d+/.test(data.tag_name)) return;

    for (const el of document.querySelectorAll<HTMLElement>("[data-latest-version]")) {
      el.textContent = data.tag_name;
    }
    for (const item of data.assets ?? []) {
      if (item.name && item.browser_download_url) {
        assetsByName.set(item.name, item.browser_download_url);
      }
    }
    onUpdated();
  } catch {
    // Keep static fallback URLs intact if offline.
  }
}

function syncPrimaryLinks(target: DownloadTarget, href: string): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-download-primary]")) {
    link.href = href;
    link.title = target.asset;
  }
  for (const label of document.querySelectorAll<HTMLElement>("[data-hero-download-label]")) {
    label.textContent = target.heroLabel;
  }
  for (const icon of document.querySelectorAll<HTMLElement>("[data-os-icon]")) {
    icon.hidden = icon.dataset.osIcon !== target.os;
  }
}

function menuRowTarget(family: string, arch: LinuxArch): DownloadTarget {
  if (family === "windows") return getDownloadById("windows-x86_64");
  if (family === "deb") return getDownloadById(resolveDownloadId("linux", "deb", arch));
  if (family === "rpm") return getDownloadById(resolveDownloadId("linux", "rpm", arch));
  return getDownloadById("macos-arm64");
}

function syncMenuRows(
  active: DownloadTarget,
  arch: LinuxArch,
  urlFor: (target: DownloadTarget) => string,
): void {
  const activeKey = active.os === "linux" ? active.format : active.os;
  for (const row of document.querySelectorAll<HTMLElement>("[data-menu-row]")) {
    row.classList.toggle("is-selected", (row.dataset.menuRow ?? "") === activeKey);
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-menu-family]")) {
    const family = link.dataset.menuFamily ?? "";
    link.href = urlFor(menuRowTarget(family, arch));
    link.setAttribute("aria-checked", String(family === activeKey));
  }
  for (const sel of document.querySelectorAll<HTMLSelectElement>("[data-menu-arch]")) {
    sel.value = arch;
  }
}

function syncToggleGroup(
  selector: string,
  attr: "osTab" | "formatTab" | "archTab",
  value: string,
): void {
  for (const btn of document.querySelectorAll<HTMLButtonElement>(selector)) {
    const active = btn.dataset[attr] === value;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  }
}

function syncInstallControls(target: DownloadTarget, format: LinuxFormat, arch: LinuxArch): void {
  syncToggleGroup("[data-os-tab]", "osTab", target.os);
  syncToggleGroup("[data-format-tab]", "formatTab", format);
  syncToggleGroup("[data-arch-tab]", "archTab", arch);

  for (const el of document.querySelectorAll<HTMLElement>("[data-linux-only]")) {
    el.hidden = target.os !== "linux";
  }
  const meta = document.querySelector<HTMLElement>("[data-install-meta]");
  if (meta) {
    meta.textContent = target.metaNote;
  }
}

function bindMenuDropdown(getArch: () => LinuxArch, onSelect: (id: DownloadId) => void): void {
  const wrapper = document.querySelector<HTMLElement>("[data-download-split]");
  const toggle = document.querySelector<HTMLButtonElement>("[data-download-menu-toggle]");
  const menu = document.querySelector<HTMLElement>("[data-download-menu]");
  if (!wrapper || !toggle || !menu) return;

  const setOpen = (open: boolean): void => {
    menu.hidden = !open;
    wrapper.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(menu.hidden);
  });

  bindMenuOptions(menu, getArch, onSelect, () => setOpen(false));
  bindMenuDismiss(wrapper, menu, toggle, () => setOpen(false));
}

function bindMenuOptions(
  menu: HTMLElement,
  getArch: () => LinuxArch,
  onSelect: (id: DownloadId) => void,
  close: () => void,
): void {
  for (const link of menu.querySelectorAll<HTMLAnchorElement>("[data-menu-family]")) {
    link.addEventListener("click", () => {
      onSelect(menuRowTarget(link.dataset.menuFamily ?? "", getArch()).id);
      close();
    });
  }
  for (const sel of menu.querySelectorAll<HTMLSelectElement>("[data-menu-arch]")) {
    sel.addEventListener("click", (event) => event.stopPropagation());
    sel.addEventListener("change", () => {
      const fmt = sel.dataset.menuArch === "rpm" ? "rpm" : "deb";
      const arch = sel.value === "arm64" ? "arm64" : "x86_64";
      onSelect(resolveDownloadId("linux", fmt, arch));
    });
  }
}

function bindMenuDismiss(
  wrapper: HTMLElement,
  menu: HTMLElement,
  toggle: HTMLButtonElement,
  close: () => void,
): void {
  document.addEventListener("click", (event) => {
    if (!menu.hidden && !wrapper.contains(event.target as Node)) {
      close();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      close();
      toggle.focus();
    }
  });
}

function bindInstallControls(
  getFormat: () => LinuxFormat,
  getArch: () => LinuxArch,
  onSelect: (id: DownloadId) => void,
): void {
  for (const tab of document.querySelectorAll<HTMLButtonElement>("[data-os-tab]")) {
    tab.addEventListener("click", () => {
      const os = tab.dataset.osTab as DownloadOs | undefined;
      if (os) onSelect(resolveDownloadId(os, getFormat(), getArch()));
    });
  }
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-format-tab]")) {
    btn.addEventListener("click", () => {
      const fmt = btn.dataset.formatTab as LinuxFormat | undefined;
      if (fmt) onSelect(resolveDownloadId("linux", fmt, getArch()));
    });
  }
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-arch-tab]")) {
    btn.addEventListener("click", () => {
      const arch = btn.dataset.archTab as LinuxArch | undefined;
      if (arch) onSelect(resolveDownloadId("linux", getFormat(), arch));
    });
  }
}
