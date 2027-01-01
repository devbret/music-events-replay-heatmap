import { HEAT_TRAIL_DECAY, HEAT_TRAIL_MONTHS } from "./config.js";
import { heatLegend, heatToggle, legendNote, trailToggle } from "./dom.js";
import { map, overlay } from "./mapView.js";
import { state } from "./state.js";

let heatLayer = null;

export function ensureHeatLayer() {
  if (heatLayer) return heatLayer;
  if (!L.heatLayer) return null;

  heatLayer = L.heatLayer([], {
    radius: 38,
    blur: 24,
    maxZoom: 4,
    minOpacity: 0.3,
    gradient: {
      0.08: "#57106e",
      0.22: "#bc3754",
      0.45: "#f98e09",
      0.75: "#fcffa4",
    },
  });

  return heatLayer;
}

export function isTrailOn() {
  return !!(trailToggle && trailToggle.checked);
}

export function heatPointsForMonth(idx, withTrail) {
  const windowSize = withTrail ? HEAT_TRAIL_MONTHS : 1;
  const pts = [];

  for (let age = 0; age < windowSize; age++) {
    const frame = state.timeline[idx - age];
    if (!frame) break;

    const weight = Math.pow(HEAT_TRAIL_DECAY, age);
    for (const e of frame.events || []) {
      if (Number.isFinite(e.lat) && Number.isFinite(e.lng)) {
        pts.push([e.lat, e.lng, weight]);
      }
    }
  }

  return pts;
}

export function computeHeatMax(withTrail) {
  let maxDensity = 1;

  for (let i = 0; i < state.timeline.length; i++) {
    const buckets = new Map();
    for (const p of heatPointsForMonth(i, withTrail)) {
      const key = `${Math.round(p[0] * 2)},${Math.round(p[1] * 2)}`;
      const sum = (buckets.get(key) || 0) + p[2];
      buckets.set(key, sum);
      if (sum > maxDensity) maxDensity = sum;
    }
  }

  return maxDensity;
}

export function setHeatMode(enabled) {
  const hl = ensureHeatLayer();
  if (!hl) {
    if (heatToggle) heatToggle.checked = false;
    return;
  }

  if (trailToggle) trailToggle.disabled = !enabled;
  if (heatLegend) heatLegend.hidden = !enabled;

  if (enabled) {
    overlay.style("display", "none");
    if (!map.hasLayer(hl)) hl.addTo(map);
  } else {
    overlay.style("display", null);
    if (map.hasLayer(hl)) map.removeLayer(hl);
  }
}

export function updateHeatLegend() {
  if (!legendNote) return;
  legendNote.textContent = isTrailOn()
    ? `Weighted over the past ${HEAT_TRAIL_MONTHS} months`
    : "Current month only";
}

export function updateHeatForMonth(idx) {
  const hl = ensureHeatLayer();
  if (!hl) return;

  const withTrail = isTrailOn();
  hl.setLatLngs(heatPointsForMonth(idx, withTrail));
  hl.setOptions({
    max: (withTrail ? state.heatMax.trail : state.heatMax.single) * 0.35,
  });
}
