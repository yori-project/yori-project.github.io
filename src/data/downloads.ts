import { SITE } from "./site";

export type DownloadId =
  "macos-arm64" | "linux-deb-amd64" | "linux-deb-arm64" | "linux-rpm-x86_64" | "linux-rpm-aarch64";

export type PlatformFamily = "macos" | "linux-deb" | "linux-rpm";
export type LinuxArch = "x86_64" | "arm64";

export interface DownloadTarget {
  readonly id: DownloadId;
  readonly family: PlatformFamily;
  readonly os: "macos" | "linux";
  readonly arch: LinuxArch;
  readonly asset: string;
  readonly heroLabel: string;
  readonly menuTitle: string;
  readonly menuSub: string;
  readonly formatBadge: string;
  readonly metaNote: string;
  readonly fallbackUrl: string;
}

export const DEFAULT_DOWNLOAD_ID: DownloadId = "macos-arm64";

export const DOWNLOADS: readonly DownloadTarget[] = [
  {
    id: "macos-arm64",
    family: "macos",
    os: "macos",
    arch: "arm64",
    asset: "Yori-macos-aarch64.dmg",
    heroLabel: "Download for macOS",
    menuTitle: "macOS",
    menuSub: "Apple Silicon",
    formatBadge: ".dmg",
    metaNote: "Yori-macos-aarch64.dmg · Apple Silicon",
    fallbackUrl: `${SITE.appRepo}/releases/download/${SITE.fallbackRelease}/Yori-macos-aarch64.dmg`,
  },
  {
    id: "linux-deb-amd64",
    family: "linux-deb",
    os: "linux",
    arch: "x86_64",
    asset: "Yori-linux-amd64.deb",
    heroLabel: "Download for Linux (.deb)",
    menuTitle: "Debian / Ubuntu",
    menuSub: "x86_64",
    formatBadge: ".deb",
    metaNote: "Yori-linux-amd64.deb · Debian & Ubuntu (x86_64)",
    fallbackUrl: SITE.releasesUrl,
  },
  {
    id: "linux-deb-arm64",
    family: "linux-deb",
    os: "linux",
    arch: "arm64",
    asset: "Yori-linux-arm64.deb",
    heroLabel: "Download for Linux (.deb)",
    menuTitle: "Debian / Ubuntu",
    menuSub: "ARM64",
    formatBadge: ".deb",
    metaNote: "Yori-linux-arm64.deb · Debian & Ubuntu (ARM64)",
    fallbackUrl: SITE.releasesUrl,
  },
  {
    id: "linux-rpm-x86_64",
    family: "linux-rpm",
    os: "linux",
    arch: "x86_64",
    asset: "Yori-linux-x86_64.rpm",
    heroLabel: "Download for Linux (.rpm)",
    menuTitle: "Fedora / RHEL / SUSE",
    menuSub: "x86_64",
    formatBadge: ".rpm",
    metaNote: "Yori-linux-x86_64.rpm · Fedora, RHEL & SUSE (x86_64)",
    fallbackUrl: SITE.releasesUrl,
  },
  {
    id: "linux-rpm-aarch64",
    family: "linux-rpm",
    os: "linux",
    arch: "arm64",
    asset: "Yori-linux-aarch64.rpm",
    heroLabel: "Download for Linux (.rpm)",
    menuTitle: "Fedora / RHEL / SUSE",
    menuSub: "ARM64",
    formatBadge: ".rpm",
    metaNote: "Yori-linux-aarch64.rpm · Fedora, RHEL & SUSE (ARM64)",
    fallbackUrl: SITE.releasesUrl,
  },
];

export function getDownloadById(id: DownloadId): DownloadTarget {
  return DOWNLOADS.find((item) => item.id === id) ?? DOWNLOADS[0];
}

export function resolveDownloadId(family: PlatformFamily, arch: LinuxArch): DownloadId {
  if (family === "macos") return "macos-arm64";
  if (family === "linux-rpm") {
    return arch === "arm64" ? "linux-rpm-aarch64" : "linux-rpm-x86_64";
  }
  return arch === "arm64" ? "linux-deb-arm64" : "linux-deb-amd64";
}

export function detectDownloadFromHints(
  platformHint: string,
  userAgent: string,
  archHint: string,
): DownloadId {
  const combined = `${platformHint} ${userAgent}`.toLowerCase();
  if (!combined.includes("linux") || combined.includes("android")) {
    return DEFAULT_DOWNLOAD_ID;
  }
  const archText = `${archHint} ${platformHint} ${userAgent}`.toLowerCase();
  const isArm = /arm64|aarch64/.test(archText);
  const isRpm = /fedora|red hat|rhel|centos|rocky|alma|suse|opensuse/.test(combined);
  return resolveDownloadId(isRpm ? "linux-rpm" : "linux-deb", isArm ? "arm64" : "x86_64");
}
