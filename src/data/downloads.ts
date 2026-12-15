import { SITE } from "./site";

export type DownloadId =
  | "macos-arm64"
  | "windows-x86_64"
  | "linux-deb-amd64"
  | "linux-deb-arm64"
  | "linux-rpm-x86_64"
  | "linux-rpm-aarch64";

export type DownloadOs = "macos" | "windows" | "linux";
export type LinuxFormat = "deb" | "rpm";
export type LinuxArch = "x86_64" | "arm64";

export interface DownloadTarget {
  readonly id: DownloadId;
  readonly os: DownloadOs;
  readonly format: LinuxFormat | "dmg" | "zip";
  readonly arch: LinuxArch;
  readonly asset: string;
  readonly heroLabel: string;
  readonly metaNote: string;
  readonly fallbackUrl: string;
}

export const DEFAULT_DOWNLOAD_ID: DownloadId = "macos-arm64";

function fallbackAssetUrl(asset: string): string {
  return `${SITE.appRepo}/releases/download/${SITE.fallbackRelease}/${asset}`;
}

export const DOWNLOADS: readonly DownloadTarget[] = [
  {
    id: "macos-arm64",
    os: "macos",
    format: "dmg",
    arch: "arm64",
    asset: "Yori-macos-aarch64.dmg",
    heroLabel: "Download for macOS",
    metaNote: "Yori-macos-aarch64.dmg · Apple Silicon",
    fallbackUrl: fallbackAssetUrl("Yori-macos-aarch64.dmg"),
  },
  {
    id: "windows-x86_64",
    os: "windows",
    format: "zip",
    arch: "x86_64",
    asset: "Yori-windows-x86_64.zip",
    heroLabel: "Download for Windows",
    metaNote: "Yori-windows-x86_64.zip · x86_64 · Remote Linux servers",
    fallbackUrl: fallbackAssetUrl("Yori-windows-x86_64.zip"),
  },
  {
    id: "linux-deb-amd64",
    os: "linux",
    format: "deb",
    arch: "x86_64",
    asset: "Yori-linux-amd64.deb",
    heroLabel: "Download for Linux",
    metaNote: "Yori-linux-amd64.deb · Ubuntu / Debian (x86_64)",
    fallbackUrl: fallbackAssetUrl("Yori-linux-amd64.deb"),
  },
  {
    id: "linux-deb-arm64",
    os: "linux",
    format: "deb",
    arch: "arm64",
    asset: "Yori-linux-arm64.deb",
    heroLabel: "Download for Linux",
    metaNote: "Yori-linux-arm64.deb · Ubuntu / Debian (ARM64)",
    fallbackUrl: fallbackAssetUrl("Yori-linux-arm64.deb"),
  },
  {
    id: "linux-rpm-x86_64",
    os: "linux",
    format: "rpm",
    arch: "x86_64",
    asset: "Yori-linux-x86_64.rpm",
    heroLabel: "Download for Linux",
    metaNote: "Yori-linux-x86_64.rpm · Fedora / RHEL / SUSE (x86_64)",
    fallbackUrl: fallbackAssetUrl("Yori-linux-x86_64.rpm"),
  },
  {
    id: "linux-rpm-aarch64",
    os: "linux",
    format: "rpm",
    arch: "arm64",
    asset: "Yori-linux-aarch64.rpm",
    heroLabel: "Download for Linux",
    metaNote: "Yori-linux-aarch64.rpm · Fedora / RHEL / SUSE (ARM64)",
    fallbackUrl: fallbackAssetUrl("Yori-linux-aarch64.rpm"),
  },
];

export function getDownloadById(id: DownloadId): DownloadTarget {
  return DOWNLOADS.find((item) => item.id === id) ?? DOWNLOADS[0];
}

export function resolveDownloadId(
  os: DownloadOs,
  format: LinuxFormat,
  arch: LinuxArch,
): DownloadId {
  if (os === "macos") return "macos-arm64";
  if (os === "windows") return "windows-x86_64";
  if (format === "rpm") {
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
  if (/\bwindows\b|\bwin(?:32|64)\b|\bwow64\b/.test(combined)) {
    return "windows-x86_64";
  }
  if (!combined.includes("linux") || combined.includes("android")) {
    return DEFAULT_DOWNLOAD_ID;
  }
  const archText = `${archHint} ${platformHint} ${userAgent}`.toLowerCase();
  const isArm = /arm64|aarch64/.test(archText);
  const isRpm = /fedora|red hat|rhel|centos|rocky|alma|suse|opensuse/.test(combined);
  return resolveDownloadId("linux", isRpm ? "rpm" : "deb", isArm ? "arm64" : "x86_64");
}
