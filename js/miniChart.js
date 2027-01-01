import { state } from "./state.js";

const miniSvg = d3.select("#miniChart");

export function renderMiniChart() {
  const W = 600;
  const H = 90;
  const pad = { l: 8, r: 8, t: 10, b: 18 };

  miniSvg.selectAll("*").remove();

  const x = d3
    .scaleBand()
    .domain(d3.range(state.miniData.length))
    .range([pad.l, W - pad.r])
    .paddingInner(0.1);

  state.miniX = x;

  const y = d3
    .scaleLinear()
    .domain([0, d3.max(state.miniData, (d) => d.count) || 1])
    .nice()
    .range([H - pad.b, pad.t]);

  miniSvg
    .append("g")
    .selectAll("rect")
    .data(state.miniData)
    .enter()
    .append("rect")
    .attr("class", "miniBar")
    .attr("x", (_d, i) => x(i))
    .attr("y", (d) => y(d.count))
    .attr("width", x.bandwidth())
    .attr("height", (d) => H - pad.b - y(d.count));

  miniSvg.selectAll("rect.miniBar").each(function (_d, i) {
    d3.select(this).on("click", () => state.onMonthChange(i));
  });

  const tickEvery = Math.max(1, Math.floor(state.miniData.length / 8));
  const ticks = d3.range(0, state.miniData.length, tickEvery);

  miniSvg
    .append("g")
    .selectAll("text")
    .data(ticks)
    .enter()
    .append("text")
    .attr("class", "miniAxisText")
    .attr("x", (i) => x(i) + x.bandwidth() / 2)
    .attr("y", H - 4)
    .attr("text-anchor", "middle")
    .text((i) => {
      const m = state.miniData[i].month;
      const [yy, mm] = m.split("-");
      return mm === "01" ? yy : "";
    });

  miniSvg
    .append("line")
    .attr("class", "miniCursor")
    .attr("y1", pad.t)
    .attr("y2", H - pad.b);

  setMiniActive(state.monthIndex);
}

export function setMiniActive(activeIdx) {
  miniSvg
    .selectAll("rect.miniBar")
    .classed("active", (_d, i) => i === activeIdx);

  if (state.miniX) {
    const cx = state.miniX(activeIdx) + state.miniX.bandwidth() / 2;
    miniSvg.select("line.miniCursor").attr("x1", cx).attr("x2", cx);
  }
}
