import { tooltip } from "./dom.js";
import { escapeHtml } from "./util.js";

export function showTooltip(evt, d) {
  tooltip.setAttribute("aria-hidden", "false");
  tooltip.style.opacity = "1";

  const city = d.city ? d.city : "Unknown city";
  const country = d.country ? d.country : "Unknown country";
  const venue = d.venue ? d.venue : "Unknown venue";
  const type = d.type ? d.type : "other";

  tooltip.innerHTML = `
    <div class="tname">${escapeHtml(d.name || "Untitled")}</div>
    <div class="tmeta">
      <div><b>Type:</b> ${escapeHtml(type)}</div>
      <div><b>Date:</b> ${escapeHtml(d.date || "")}</div>
      <div><b>Venue:</b> ${escapeHtml(venue)}</div>
      <div><b>Area:</b> ${escapeHtml(city)}, ${escapeHtml(country)}</div>
      <div><b>Coords:</b> ${Number(d.lat).toFixed(5)}, ${Number(d.lng).toFixed(5)}</div>
    </div>
  `;

  moveTooltip(evt);
}

export function moveTooltip(evt) {
  const rect = document.getElementById("map").getBoundingClientRect();
  const x = evt.clientX - rect.left + 14;
  const y = evt.clientY - rect.top + 14;
  tooltip.style.transform = `translate(${x}px, ${y}px)`;
}

export function hideTooltip() {
  tooltip.setAttribute("aria-hidden", "true");
  tooltip.style.opacity = "0";
}
