import { TYPE_COLORS } from "./config.js";
import { eventList } from "./dom.js";
import { escapeHtml } from "./util.js";

export function renderTypeBadge(type) {
  const color = TYPE_COLORS.get(type) || "#d9d9d9";
  return `<span class="badge" style="border-color:${color}; color:${color};">${escapeHtml(type)}</span>`;
}

export function renderEventList(events) {
  if (!events || events.length === 0) {
    eventList.innerHTML = `<div class="muted">No events this month.</div>`;
    return;
  }

  const max = 60;
  const slice = events.slice(0, max);

  eventList.innerHTML = slice
    .map((e) => {
      const parts = [];
      parts.push(renderTypeBadge(e.type || "other"));
      if (e.date)
        parts.push(`<span class="badge">${escapeHtml(e.date)}</span>`);
      if (e.city)
        parts.push(`<span class="badge">${escapeHtml(e.city)}</span>`);
      if (e.country)
        parts.push(`<span class="badge">${escapeHtml(e.country)}</span>`);
      if (e.venue)
        parts.push(`<span class="badge">${escapeHtml(e.venue)}</span>`);

      return `
      <div class="eventCard">
        <div class="name">${escapeHtml(e.name || "Untitled")}</div>
        <div class="meta">${parts.join("")}</div>
      </div>
    `;
    })
    .join("");

  if (events.length > max) {
    eventList.innerHTML += `<div class="muted small">Showing ${max} of ${events.length} events.</div>`;
  }
}
