import createGlobe from "cobe";

interface HubDef {
  readonly id: string;
  readonly name: string;
  readonly location: [number, number];
  readonly tone: "lime" | "blue";
  readonly primary?: boolean;
}

const HUBS: readonly HubDef[] = [
  { id: "sf", name: "San Francisco", location: [37.77, -122.42], tone: "lime" },
  { id: "nyc", name: "New York", location: [40.71, -74.01], tone: "blue" },
  { id: "sp", name: "São Paulo", location: [-23.55, -46.63], tone: "lime" },
  { id: "lon", name: "London", location: [51.51, -0.13], tone: "lime", primary: true },
  { id: "dxb", name: "Dubai", location: [25.2, 55.27], tone: "blue" },
  { id: "tok", name: "Tokyo", location: [35.68, 139.69], tone: "lime" },
  { id: "sin", name: "Singapore", location: [1.35, 103.82], tone: "blue" },
];

const LIME_RGB: [number, number, number] = [0.843, 0.949, 0.353];
const BLUE_RGB: [number, number, number] = [0.353, 0.663, 1.0];

const ARCS = [
  { from: HUBS[0].location, to: HUBS[3].location, color: LIME_RGB },
  { from: HUBS[1].location, to: HUBS[3].location, color: BLUE_RGB },
  { from: HUBS[2].location, to: HUBS[3].location, color: LIME_RGB },
  { from: HUBS[3].location, to: HUBS[4].location, color: BLUE_RGB },
  { from: HUBS[4].location, to: HUBS[6].location, color: LIME_RGB },
  { from: HUBS[3].location, to: HUBS[5].location, color: LIME_RGB },
  { from: HUBS[1].location, to: HUBS[2].location, color: BLUE_RGB },
];

const BASE_PHI = 4.52;
const BASE_THETA = 0.24;
const ELEV = 0.035;
const SCALE = 1.06;

export function initGlobeCanvas(): void {
  const canvas = document.querySelector<HTMLCanvasElement>("[data-yori-globe]");
  const stage = document.querySelector<HTMLElement>("[data-globe-stage]");
  if (!canvas || !stage) return;

  const size = Math.max(320, Math.round(stage.getBoundingClientRect().width || 560));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let basePhi = BASE_PHI;
  let baseTheta = BASE_THETA;
  let curPhi = basePhi;
  let curTheta = baseTheta;
  let mousePhi = 0;
  let mouseTheta = 0;
  let rafId = 0;

  const globe = createGlobe(canvas, {
    devicePixelRatio: dpr,
    width: size,
    height: size,
    phi: curPhi,
    theta: curTheta,
    dark: 1,
    diffuse: 1.4,
    mapSamples: 20000,
    mapBrightness: 7.5,
    mapBaseBrightness: 0.04,
    baseColor: [0.22, 0.24, 0.28],
    markerColor: LIME_RGB,
    glowColor: [0.055, 0.058, 0.068],
    scale: SCALE,
    markerElevation: ELEV,
    arcWidth: 0.55,
    arcHeight: 0.22,
    markers: HUBS.map((h) => ({
      location: h.location,
      size: h.primary ? 0.045 : 0.032,
      color: h.tone === "lime" ? LIME_RGB : BLUE_RGB,
    })),
    arcs: ARCS,
  });

  const pinEls = new Map<string, HTMLElement>();
  for (const el of stage.querySelectorAll<HTMLElement>("[data-globe-pin]")) {
    const id = el.dataset.globePin;
    if (id) pinEls.set(id, el);
  }

  const syncPins = (phi: number, theta: number): void => {
    for (const hub of HUBS) {
      const el = pinEls.get(hub.id);
      if (!el) continue;
      const pt = projectOnCobe(hub.location, phi, theta);
      el.style.left = `${(pt.x * 100).toFixed(2)}%`;
      el.style.top = `${(pt.y * 100).toFixed(2)}%`;
      el.classList.toggle("is-hidden", !pt.visible);
    }
  };

  const renderStep = (): void => {
    const targetPhi = basePhi + mousePhi;
    const targetTheta = clamp(baseTheta + mouseTheta, -0.55, 0.75);
    curPhi += (targetPhi - curPhi) * 0.04;
    curTheta += (targetTheta - curTheta) * 0.04;
    globe.update({ phi: curPhi, theta: curTheta });
    syncPins(curPhi, curTheta);

    const settled =
      Math.abs(targetPhi - curPhi) < 0.0005 && Math.abs(targetTheta - curTheta) < 0.0005;
    rafId = settled ? 0 : window.requestAnimationFrame(renderStep);
  };

  const kick = (): void => {
    if (!rafId) rafId = window.requestAnimationFrame(renderStep);
  };

  bindSubtleInteraction(stage, {
    onMove: (nx, ny) => {
      mousePhi = -nx * 0.42;
      mouseTheta = ny * 0.16;
      kick();
    },
    onLeave: () => {
      mousePhi = 0;
      mouseTheta = 0;
      kick();
    },
    onDrag: (dx, dy) => {
      basePhi -= dx * 0.006;
      baseTheta = clamp(baseTheta + dy * 0.005, -0.55, 0.75);
      kick();
    },
  });

  syncPins(curPhi, curTheta);
}

interface GlobeInputHandlers {
  readonly onMove: (nx: number, ny: number) => void;
  readonly onLeave: () => void;
  readonly onDrag: (dx: number, dy: number) => void;
}

function bindSubtleInteraction(stage: HTMLElement, h: GlobeInputHandlers): void {
  const section = stage.closest<HTMLElement>("#collaboration") ?? stage;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  section.addEventListener("pointermove", (event) => {
    if (dragging) return;
    const rect = section.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    h.onMove(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      ((event.clientY - rect.top) / rect.height) * 2 - 1,
    );
  });

  section.addEventListener("pointerleave", () => {
    if (!dragging) h.onLeave();
  });

  stage.addEventListener("pointerdown", (event) => {
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    stage.setPointerCapture(event.pointerId);
    stage.classList.add("is-dragging");
  });

  stage.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    h.onDrag(event.clientX - lastX, event.clientY - lastY);
    lastX = event.clientX;
    lastY = event.clientY;
  });

  const endDrag = (): void => {
    dragging = false;
    stage.classList.remove("is-dragging");
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
}

// Matches `cobe` 2.2.0 shader projection (`I`, `ee`, `te`) for 1:1 marker alignment.
function projectOnCobe(
  [latDeg, lonDeg]: [number, number],
  phi: number,
  theta: number,
): { x: number; y: number; visible: boolean } {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180 - Math.PI;
  const r = 0.8 + ELEV;
  const vx = -Math.cos(lat) * Math.cos(lon) * r;
  const vy = Math.sin(lat) * r;
  const vz = Math.cos(lat) * Math.sin(lon) * r;

  const cp = Math.cos(phi);
  const sp = Math.sin(phi);
  const rx = cp * vx + sp * vz;
  const rz = cp * vz - sp * vx;

  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const gy = ct * vy - st * rz;
  const gz = st * vy + ct * rz;

  return {
    x: (rx * SCALE + 1) / 2,
    y: (-gy * SCALE + 1) / 2,
    visible: gz >= 0.04,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
