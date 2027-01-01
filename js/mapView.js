import { OPENING_CENTER, OPENING_ZOOM } from "./config.js";

export const map = L.map("map", {
  zoomControl: true,
  preferCanvas: false,
}).setView(OPENING_CENTER, OPENING_ZOOM);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

L.svg().addTo(map);
export const overlay = d3.select(map.getPanes().overlayPane).select("svg");
export const g = overlay.append("g").attr("class", "leaflet-zoom-hide");

export function repositionOverlay() {
  g.selectAll("circle.eventDot")
    .attr("cx", (d) => map.latLngToLayerPoint([d.lat, d.lng]).x)
    .attr("cy", (d) => map.latLngToLayerPoint([d.lat, d.lng]).y);
}

map.on("zoom move viewreset", repositionOverlay);
