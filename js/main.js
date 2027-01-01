import {
  DATA_URL,
  MONTH_NAMES,
  OPENING_CENTER,
  OPENING_ZOOM,
} from "./config.js";
import {
  countLabel,
  eventList,
  heatToggle,
  monthLabel,
  monthSlider,
  pauseBtn,
  playBtn,
  positionLabel,
  rangeEnd,
  rangeStart,
  speedSelect,
  trailToggle,
  yearLabel,
} from "./dom.js";
import { classifyEventType, colorForEvent } from "./eventTypes.js";
import { renderEventList } from "./eventList.js";
import {
  computeHeatMax,
  setHeatMode,
  updateHeatForMonth,
  updateHeatLegend,
} from "./heatmap.js";
import { g, map, repositionOverlay } from "./mapView.js";
import { renderMiniChart, setMiniActive } from "./miniChart.js";
import { startPlayback, stopPlayback } from "./playback.js";
import { state } from "./state.js";
import { hideTooltip, moveTooltip, showTooltip } from "./tooltip.js";

function updateOverlayForMonth(idx) {
  state.monthIndex = idx;
  const frame = state.timeline[state.monthIndex];
  if (!frame) return;

  hideTooltip();

  const { month, events } = frame;

  const [yy, mm] = month.split("-");
  yearLabel.textContent = String(Number(yy));
  monthLabel.textContent = MONTH_NAMES[Number(mm) - 1] || month;
  countLabel.textContent = String(events.length);
  positionLabel.textContent = `${state.monthIndex + 1} of ${state.timeline.length}`;
  monthSlider.value = String(state.monthIndex);

  renderEventList(events);

  const heatOn = !!(heatToggle && heatToggle.checked);
  if (heatOn) {
    updateHeatForMonth(state.monthIndex);
    setMiniActive(state.monthIndex);
    return;
  }

  const sel = g
    .selectAll("circle.eventDot")
    .data(events, (d) => d.id || `${d.name}-${d.lat}-${d.lng}-${d.date}`);

  sel.exit().remove();

  const enter = sel
    .enter()
    .append("circle")
    .attr("class", "eventDot")
    .attr("r", 6)
    .attr("fill", (d) => colorForEvent(d))
    .attr("stroke", (d) => colorForEvent(d))
    .attr("stroke-width", 1)
    .attr("cx", (d) => map.latLngToLayerPoint([d.lat, d.lng]).x)
    .attr("cy", (d) => map.latLngToLayerPoint([d.lat, d.lng]).y)
    .on("mouseenter", function (evt, d) {
      showTooltip(evt, d);
    })
    .on("mousemove", function (evt) {
      moveTooltip(evt);
    })
    .on("mouseleave", function () {
      hideTooltip();
    })
    .on("click", function (_evt, d) {
      map.flyTo([d.lat, d.lng], Math.max(map.getZoom(), 6), {
        duration: 0.6,
      });
    });

  sel
    .attr("fill", (d) => colorForEvent(d))
    .attr("stroke", (d) => colorForEvent(d));

  enter.merge(sel);

  repositionOverlay();
  setMiniActive(state.monthIndex);
}

async function init() {
  state.playbackMs = Number(speedSelect.value);

  monthLabel.textContent = "Loading…";
  eventList.innerHTML = `<div class="muted">Loading timeline…</div>`;

  const res = await fetch(DATA_URL);
  if (!res.ok) throw new Error(`Failed to fetch ${DATA_URL}: ${res.status}`);
  const data = await res.json();

  state.timeline = data.timeline || [];

  for (const frame of state.timeline) {
    const evs = frame.events || [];
    for (const e of evs) {
      e.type = classifyEventType(e.name);
    }
  }

  if (state.timeline.length === 0) {
    monthLabel.textContent = "No data";
    eventList.innerHTML = `<div class="muted">Timeline is empty.</div>`;
    return;
  }

  monthSlider.min = "0";
  monthSlider.max = String(state.timeline.length - 1);
  monthSlider.value = "0";

  rangeStart.textContent = state.timeline[0].month;
  rangeEnd.textContent = state.timeline[state.timeline.length - 1].month;

  state.miniData = state.timeline.map((d) => ({
    month: d.month,
    count: (d.events || []).length,
  }));

  state.onMonthChange = updateOverlayForMonth;

  renderMiniChart();

  state.heatMax.single = computeHeatMax(false);
  state.heatMax.trail = computeHeatMax(true);

  updateOverlayForMonth(0);

  map.setView(OPENING_CENTER, OPENING_ZOOM, { animate: false });

  repositionOverlay();

  if (heatToggle) {
    heatToggle.addEventListener("change", () => {
      setHeatMode(heatToggle.checked);
      updateOverlayForMonth(state.monthIndex);
    });

    setHeatMode(heatToggle.checked);
  }

  if (trailToggle) {
    trailToggle.addEventListener("change", () => {
      updateHeatLegend();
      if (heatToggle && heatToggle.checked) {
        updateOverlayForMonth(state.monthIndex);
      }
    });
  }

  updateHeatLegend();
}

init().catch((err) => {
  console.error(err);
  monthLabel.textContent = "Error loading data";
  eventList.innerHTML = `<div class="muted">Check console for details.</div>`;
});

playBtn.addEventListener("click", () => startPlayback());
pauseBtn.addEventListener("click", () => stopPlayback());

speedSelect.addEventListener("change", () => {
  state.playbackMs = Number(speedSelect.value);
  if (state.timer) {
    stopPlayback();
    startPlayback();
  }
});

monthSlider.addEventListener("input", () => {
  stopPlayback();
  updateOverlayForMonth(Number(monthSlider.value));
});
