"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { TrafficChart } from "@/components/TrafficChart";
import { readApiError, type Site } from "@/lib/types";

export function DashboardClient() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSites() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/domains");
      if (!response.ok) throw new Error(await readApiError(response));
      setSites((await response.json()) as Site[]);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load account data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/domains")
      .then(async (response) => {
        if (!response.ok) throw new Error(await readApiError(response));
        return (await response.json()) as Site[];
      })
      .then((data) => { if (active) setSites(data); })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load account data.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const requests = sites.reduce((sum, site) => sum + (site.requestsToday ?? 0), 0);
  const threats = sites.reduce((sum, site) => sum + (site.threatsBlocked ?? 0), 0);

  return (
    <>
      <div className="dashboard-welcome">
        <div><div className="eyebrow">SATURDAY, DECEMBER 5, 2026</div><h1>Good afternoon, Alex</h1><p>Here’s what’s happening across your account.</p></div>
        <Link href="/sites" className="button button-primary"><Icon name="plus" size={17} /> Add a website</Link>
      </div>
      <div className="health-banner">
        <span className="health-check"><Icon name="check" size={17} /></span>
        <span><strong>All systems operational</strong><small>Cloudflare is serving your websites normally.</small></span>
        <Link href="/analytics">View traffic <Icon name="arrow" size={15} /></Link>
      </div>

      <div className="dashboard-metrics">
        <article className="dashboard-metric"><div><span>Websites</span><span className="metric-icon orange"><Icon name="globe" size={16} /></span></div><strong>{loading ? "—" : sites.length}</strong><small>{loading ? "Loading sites" : `${sites.filter((site) => site.status === "active").length} active`}</small></article>
        <article className="dashboard-metric"><div><span>Requests today</span><span className="metric-icon blue"><Icon name="activity" size={16} /></span></div><strong>{loading ? "—" : requests.toLocaleString()}</strong><small><span className="trend-up">↑ 12.8%</span> vs. previous day</small></article>
        <article className="dashboard-metric"><div><span>Threats blocked</span><span className="metric-icon purple"><Icon name="shield" size={16} /></span></div><strong>{loading ? "—" : threats.toLocaleString()}</strong><small>Across all websites</small></article>
        <article className="dashboard-metric"><div><span>Account plan</span><span className="metric-icon green"><Icon name="check" size={16} /></span></div><strong>Free</strong><small><Link href="/settings" className="inline-link">View account details <Icon name="arrow" size={13} /></Link></small></article>
      </div>

      <div className="dashboard-columns">
        <section className="panel traffic-panel">
          <div className="panel-heading"><div><h2>Traffic overview</h2><p>Requests served across your websites</p></div><Link className="panel-link" href="/analytics">View analytics <Icon name="arrow" size={15} /></Link></div>
          <TrafficChart compact />
        </section>
        <section className="panel activity-panel">
          <div className="panel-heading"><div><h2>Security activity</h2><p>Recent protection events</p></div><Link className="icon-link" href="/security" aria-label="View security"><Icon name="arrow" size={16} /></Link></div>
          <div className="activity-list">
            <div className="activity-item"><span className="activity-mark blocked"><Icon name="shield" size={15} /></span><span><strong>Threat blocked</strong><small>198.51.100.24 · 2 minutes ago</small></span><b>Blocked</b></div>
            <div className="activity-item"><span className="activity-mark challenged"><Icon name="lock" size={15} /></span><span><strong>Challenge served</strong><small>203.0.113.8 · 18 minutes ago</small></span><b>Challenged</b></div>
            <div className="activity-item"><span className="activity-mark allowed"><Icon name="check" size={15} /></span><span><strong>Request allowed</strong><small>192.0.2.16 · 31 minutes ago</small></span><b>Allowed</b></div>
          </div>
          <Link className="activity-footer" href="/security">View security events <Icon name="arrow" size={14} /></Link>
        </section>
      </div>

      <section className="panel dashboard-sites-panel">
        <div className="panel-heading"><div><h2>Your websites</h2><p>Sites in your account at a glance</p></div><Link className="panel-link" href="/sites">Manage websites <Icon name="arrow" size={15} /></Link></div>
        {loading ? <div className="loading-state"><span className="spinner" /> Loading websites…</div> : error ? (
          <div className="error-state compact-error"><div><strong>Websites couldn’t load</strong><p>{error}</p></div><button className="button button-secondary" onClick={() => void loadSites()}><Icon name="refresh" size={15} /> Retry</button></div>
        ) : sites.length === 0 ? (
          <div className="empty-state inline-empty"><span className="empty-icon"><Icon name="globe" size={23} /></span><strong>Add your first website</strong><p>Your domain dashboard will appear here.</p><Link className="button button-primary" href="/sites"><Icon name="plus" size={15} /> Get started</Link></div>
        ) : (
          <div className="dashboard-sites-list">
            {sites.slice(0, 3).map((site) => (
              <Link href={`/sites/${site._id}`} className="dashboard-site-row" key={site._id}>
                <span className="site-favicon"><Icon name="globe" size={15} /></span>
                <span className="dashboard-site-name"><strong>{site.name}</strong><small>{site.plan} plan</small></span>
                <span className={`status-pill ${site.status}`}><i />{site.status === "active" ? "Active" : "Pending setup"}</span>
                <span className="site-requests"><strong>{(site.requestsToday ?? 0).toLocaleString()}</strong><small>requests today</small></span>
                <Icon name="arrow" size={16} className="row-arrow-icon" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
