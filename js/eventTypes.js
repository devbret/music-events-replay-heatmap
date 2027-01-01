import { TYPE_COLORS } from "./config.js";

export function classifyEventType(name) {
  const s = String(name || "").toLowerCase();
  if (s.includes("premiere") || s.includes("première")) return "premiere";
  if (s.includes("funeral")) return "funeral";
  if (s.includes("performance")) return "performance";
  return "other";
}

export function colorForEvent(d) {
  const t = d.type || "other";
  return TYPE_COLORS.get(t) || "#d9d9d9";
}
