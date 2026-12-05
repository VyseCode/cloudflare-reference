"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { TrafficChart } from "@/components/TrafficChart";

const topCountries = [
  { country: "United States", code: "US", requests: "82,421", share: 45 },
  { country: "Germany", code: "DE", requests: "31,602", share: 28 },
  { country: "United Kingdom", code: "GB", requests: "24,184", share: 22 },
  { country: "Canada", code: "CA", requests: "12,320", share: 14 },
];

export function AnalyticsClient() {
  return (
    <>
      <div className="page-heading heading-with-action">
        <div><div className="eyebrow">INSIGHTS</div><h1>Analytics</h1><p>Understand how your websites are performing at the edge.</p></div>
        <Link href="/sites" className="button button-secondary"><Icon name="globe" size={16} /> Select website</Link>
      </div>
      <div className="analytics-context"><span className="demo-dot" /> Local sample data <span className="context-divider" /> Last 24 hours <span className="context-updated"><Icon name="clock" size={14} /> Updated just now</span></div>
      <div className="analytics-stats">
        <article className="analytics-stat"><span>Total requests <i className="metric-icon orange"><Icon name="activity" size={15} /></i></span><strong>184,203</strong><small className="trend-up">↑ 12.8% <span>compared to previous period</span></small></article>
        <article className="analytics-stat"><span>Data served <i className="metric-icon blue"><Icon name="server" size={15} /></i></span><strong>68.4 <small>GB</small></strong><small className="trend-up">↑ 8.2% <span>compared to previous period</span></small></article>
        <article className="analytics-stat"><span>Threats blocked <i className="metric-icon purple"><Icon name="shield" size={15} /></i></span><strong>299</strong><small className="trend-neutral">Across all websites</small></article>
        <article className="analytics-stat"><span>Cache hit ratio <i className="metric-icon green"><Icon name="zap" size={15} /></i></span><strong>84.6<small>%</small></strong><small className="trend-up">↑ 2.4% <span>compared to previous period</span></small></article>
      </div>
      <section className="panel analytics-chart-panel">
        <div className="panel-heading"><div><h2>Traffic over time</h2><p>Requests and bandwidth delivered from the edge.</p></div><span className="sample-data-tag"><span /> DEMO DATA</span></div>
        <TrafficChart />
      </section>
      <div className="analytics-bottom-grid">
        <section className="panel breakdown-panel">
          <div className="panel-heading"><div><h2>Top locations</h2><p>Request volume by visitor country</p></div><Link href="/sites" className="panel-link">View sites <Icon name="arrow" size={14} /></Link></div>
          <div className="location-list">{topCountries.map((item) => <div className="location-row" key={item.code}><span className={`flag flag-${item.code.toLowerCase()}`}>{item.code}</span><span className="location-name">{item.country}<i style={{ width: `${item.share * 1.5}%` }} /></span><strong>{item.requests}</strong></div>)}</div>
        </section>
        <section className="panel breakdown-panel">
          <div className="panel-heading"><div><h2>Request outcomes</h2><p>How requests were handled</p></div></div>
          <div className="outcomes-chart"><div className="outcomes-donut"><span><strong>184.2k</strong><small>requests</small></span></div><div className="outcomes-legend"><span><i className="outcome-cached" />Cached <strong>84.6%</strong></span><span><i className="outcome-dynamic" />Dynamic <strong>14.1%</strong></span><span><i className="outcome-blocked" />Blocked <strong>1.3%</strong></span></div></div>
        </section>
      </div>
      <div className="local-data-note"><Icon name="help" size={15} /> Analytics are illustrative local sample data and are not connected to Cloudflare’s network. <Link href="/settings">About this reference app <Icon name="arrow" size={13} /></Link></div>
    </>
  );
}
