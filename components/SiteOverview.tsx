"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { readApiError, type Site } from "@/lib/types";

export function SiteOverview({ id }: { id: string }) {
  const [site, setSite] = useState<Site | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/domains");
      if (!response.ok) throw new Error(await readApiError(response));
      const sites = (await response.json()) as Site[];
      const found = sites.find((item) => item._id === id);
      if (!found) throw new Error("This website is not in the local account.");
      setSite(found);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load this website.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/domains")
      .then(async (response) => {
        if (!response.ok) throw new Error(await readApiError(response));
        const sites = (await response.json()) as Site[];
        const found = sites.find((item) => item._id === id);
        if (!found) throw new Error("This website is not in the local account.");
        return found;
      })
      .then((found) => { if (active) setSite(found); })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load this website.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="loading-state detail-loading"><span className="spinner" /> Loading website overview…</div>;
  if (error || !site) return <div className="error-state"><div><strong>Website overview unavailable</strong><p>{error}</p></div><button className="button button-secondary" onClick={() => void load()}><Icon name="refresh" size={15} /> Try again</button></div>;

  return (
    <>
      <div className="page-heading">
        <div className="eyebrow">WEBSITE OVERVIEW</div>
        <div className="site-title-line"><span className="site-favicon large"><Icon name="globe" size={19} /></span><h1>{site.name}</h1><span className={`status-pill ${site.status}`}><i />{site.status === "active" ? "Active" : "Pending setup"}</span></div>
        <p>Monitor traffic, configure your DNS, and manage security for this website.</p>
      </div>
      {site.status === "pending" && <div className="notice-banner"><span className="notice-glyph">!</span><div><strong>Finish setting up your website</strong><p>Update your nameservers at your domain registrar to activate Cloudflare protection.</p></div><Link href="/settings" className="text-link">View setup guide <Icon name="arrow" size={15} /></Link></div>}
      <div className="metric-grid">
        <article className="metric-card"><div className="metric-label">Requests today <span className="metric-icon orange"><Icon name="activity" size={16} /></span></div><strong>{site.requestsToday.toLocaleString()}</strong><div className="metric-foot"><span className="trend-up">↑ 12.8%</span> vs. previous day</div></article>
        <article className="metric-card"><div className="metric-label">Threats blocked <span className="metric-icon purple"><Icon name="shield" size={16} /></span></div><strong>{site.threatsBlocked.toLocaleString()}</strong><div className="metric-foot"><span className="trend-neutral">Protected</span> by security rules</div></article>
        <article className="metric-card"><div className="metric-label">Bandwidth saved <span className="metric-icon blue"><Icon name="zap" size={16} /></span></div><strong>68.4 <small>GB</small></strong><div className="metric-foot">Cached at the edge</div></article>
        <article className="metric-card"><div className="metric-label">Plan <span className="metric-icon green"><Icon name="check" size={16} /></span></div><strong className="plan-metric">{site.plan}</strong><div className="metric-foot">Your current plan</div></article>
      </div>
      <section className="panel quick-actions-panel">
        <div className="section-title"><div><h2>Manage {site.name}</h2><p>Quick links to the tools you use most.</p></div><span className="panel-kicker">SITE TOOLS</span></div>
        <div className="quick-link-grid">
          <Link className="quick-link-card" href={`/dns?domainId=${site._id}`}><span className="quick-link-icon cyan"><Icon name="dns" size={20} /></span><span><strong>DNS records</strong><small>Manage DNS records and proxy status</small></span><Icon name="arrow" size={16} /></Link>
          <Link className="quick-link-card" href={`/security?domainId=${site._id}`}><span className="quick-link-icon lavender"><Icon name="security" size={20} /></span><span><strong>Security</strong><small>Configure firewall rules and protection</small></span><Icon name="arrow" size={16} /></Link>
          <Link className="quick-link-card" href={`/analytics?domainId=${site._id}`}><span className="quick-link-icon amber"><Icon name="analytics" size={20} /></span><span><strong>Analytics</strong><small>Review traffic and security insights</small></span><Icon name="arrow" size={16} /></Link>
          <Link className="quick-link-card" href="/workers"><span className="quick-link-icon blue"><Icon name="workers" size={20} /></span><span><strong>Workers & Pages</strong><small>View local deployment activity</small></span><Icon name="arrow" size={16} /></Link>
        </div>
      </section>
    </>
  );
}
