"use client";

import { useMemo, useState } from "react";

const requestSamples = [42, 48, 41, 52, 47, 68, 59, 73, 66, 86, 75, 93, 82, 102, 91, 112, 104, 119, 111, 130, 120, 139, 128, 147];
const bandwidthSamples = [25, 30, 28, 37, 34, 43, 41, 50, 46, 61, 58, 65, 63, 72, 69, 82, 76, 89, 84, 96, 93, 107, 101, 114];

function linePath(values: number[]) {
  const max = Math.max(...values);
  return values.map((value, index) => {
    const x = (index / (values.length - 1)) * 740;
    const y = 172 - (value / max) * 146;
    return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
}

export function TrafficChart({ compact = false }: { compact?: boolean }) {
  const [metric, setMetric] = useState<"requests" | "bandwidth">("requests");
  const [range, setRange] = useState("24h");
  const samples = useMemo(() => {
    const source = metric === "requests" ? requestSamples : bandwidthSamples;
    const factor = range === "7d" ? 0.82 : range === "30d" ? 0.69 : 1;
    return source.map((point, index) => Math.round(point * factor + (index % 5) * 3));
  }, [metric, range]);
  const path = linePath(samples);
  const area = `${path} L740 180 L0 180 Z`;

  return (
    <div className={`traffic-chart${compact ? " compact" : ""}`}>
      {!compact && (
        <div className="chart-toolbar">
          <div className="chart-tabs" role="tablist" aria-label="Traffic metric">
            <button className={metric === "requests" ? "selected" : ""} onClick={() => setMetric("requests")} role="tab" aria-selected={metric === "requests"}>Requests</button>
            <button className={metric === "bandwidth" ? "selected" : ""} onClick={() => setMetric("bandwidth")} role="tab" aria-selected={metric === "bandwidth"}>Bandwidth</button>
          </div>
          <select value={range} onChange={(event) => setRange(event.target.value)} aria-label="Chart time range">
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>
        </div>
      )}
      <div className="chart-legend"><span><i className="legend-orange" />{metric === "requests" ? "Requests" : "Bandwidth served"}</span><span className="legend-current">{metric === "requests" ? "184.2k" : "68.4 GB"} <small>total</small></span></div>
      <div className="chart-plot">
        <div className="chart-y-labels"><span>{metric === "requests" ? "10k" : "4 GB"}</span><span>{metric === "requests" ? "7.5k" : "3 GB"}</span><span>{metric === "requests" ? "5k" : "2 GB"}</span><span>{metric === "requests" ? "2.5k" : "1 GB"}</span><span>0</span></div>
        <svg viewBox="0 0 740 180" preserveAspectRatio="none" role="img" aria-label={`${metric} over time, local demo data`}>
          <defs><linearGradient id={compact ? "chart-fill-small" : "chart-fill"} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#f48120" stopOpacity=".17" /><stop offset="100%" stopColor="#f48120" stopOpacity="0" /></linearGradient></defs>
          {[26, 62, 98, 134, 170].map((y) => <line key={y} x1="0" x2="740" y1={y} y2={y} className="chart-grid-line" />)}
          <path d={area} fill={`url(#${compact ? "chart-fill-small" : "chart-fill"})`} />
          <path d={path} className="chart-line" />
        </svg>
      </div>
      <div className="chart-x-labels"><span>12:00 AM</span><span>4:00 AM</span><span>8:00 AM</span><span>12:00 PM</span><span>4:00 PM</span><span>Now</span></div>
    </div>
  );
}
