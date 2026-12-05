"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";

type Deployment = { id: string; project: string; branch: string; status: "Success" | "Building"; time: string; hash: string };
const initialDeployments: Deployment[] = [
  { id: "dep-1", project: "acme-edge-api", branch: "main", status: "Success", time: "8 minutes ago", hash: "a7f2c9d" },
  { id: "dep-2", project: "storefront-pages", branch: "main", status: "Success", time: "2 hours ago", hash: "6c4a81e" },
  { id: "dep-3", project: "acme-edge-api", branch: "feat/cache-rules", status: "Success", time: "Yesterday", hash: "21bc04a" },
];

export function WorkersClient() {
  const [tab, setTab] = useState<"Workers" | "Pages">("Workers");
  const [deployments, setDeployments] = useState(initialDeployments);
  const [building, setBuilding] = useState(false);
  const [notice, setNotice] = useState("");

  function simulateDeploy() {
    if (building) return;
    const deployment: Deployment = {
      id: `dep-${Date.now()}`,
      project: tab === "Workers" ? "acme-edge-api" : "storefront-pages",
      branch: "main",
      status: "Building",
      time: "Just now",
      hash: Math.random().toString(16).slice(2, 9),
    };
    setDeployments((current) => [deployment, ...current]);
    setBuilding(true);
    setNotice("Local deployment started. No external service was contacted.");
    window.setTimeout(() => {
      setDeployments((current) => current.map((item) => item.id === deployment.id ? { ...item, status: "Success" } : item));
      setBuilding(false);
      setNotice("Local deployment completed successfully.");
    }, 1700);
  }

  const visible = deployments.filter((deployment) => tab === "Workers" ? deployment.project.includes("api") : deployment.project.includes("pages"));

  return (
    <>
      <div className="page-heading heading-with-action">
        <div><div className="eyebrow">COMPUTE</div><h1>Workers & Pages</h1><p>Deploy serverless applications and sites at the edge.</p></div>
        <button className="button button-primary" onClick={simulateDeploy} disabled={building}><Icon name="zap" size={16} />{building ? "Deploying…" : "Simulate deploy"}</button>
      </div>
      <div className="local-deploy-notice"><span><Icon name="activity" size={16} /></span><div><strong>Local deployment preview</strong><p>Deployments below are sample records. “Simulate deploy” adds a local status event and does not publish code externally.</p></div></div>
      <div className="worker-stats">
        <article className="worker-stat-card"><span className="worker-stat-icon"><Icon name="workers" size={18} /></span><span><small>Active Workers</small><strong>2</strong><em>Running in demo</em></span></article>
        <article className="worker-stat-card"><span className="worker-stat-icon pages-icon"><Icon name="globe" size={18} /></span><span><small>Pages projects</small><strong>1</strong><em>Connected to Git</em></span></article>
        <article className="worker-stat-card"><span className="worker-stat-icon green"><Icon name="check" size={18} /></span><span><small>Deployments today</small><strong>{deployments.filter((item) => item.time !== "Yesterday").length}</strong><em>Across all projects</em></span></article>
        <article className="worker-stat-card"><span className="worker-stat-icon blue"><Icon name="activity" size={18} /></span><span><small>Requests handled</small><strong>24.8k</strong><em>Last 24 hours</em></span></article>
      </div>
      {notice && <div className="success-notice"><Icon name="check" size={15} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><Icon name="close" size={14} /></button></div>}
      <section className="panel deployments-panel">
        <div className="panel-toolbar">
          <div><h2>Deployments</h2><p>Recent build and release activity.</p></div>
          <div className="deploy-tabs" role="tablist" aria-label="Deployment type">
            {(["Workers", "Pages"] as const).map((item) => <button key={item} role="tab" aria-selected={tab === item} className={tab === item ? "selected" : ""} onClick={() => setTab(item)}>{item}</button>)}
          </div>
        </div>
        {!visible.length ? <div className="empty-state"><span className="empty-icon"><Icon name={tab === "Workers" ? "workers" : "globe"} size={24} /></span><strong>No {tab} deployments yet</strong><p>Run a local simulated deployment to see a status here.</p><button className="button button-primary" onClick={simulateDeploy}><Icon name="zap" size={15} /> Simulate deploy</button></div> : (
          <div className="deployment-list">
            {visible.map((deployment) => (
              <article className="deployment-row" key={deployment.id}>
                <span className={`deployment-status ${deployment.status === "Success" ? "success" : "building"}`}>{deployment.status === "Success" ? <Icon name="check" size={16} /> : <span className="spinner small-spinner" />}</span>
                <div className="deployment-project"><strong>{deployment.project}</strong><span><span className="branch-icon">⑂</span> {deployment.branch} <code>{deployment.hash}</code></span></div>
                <span className={`deployment-badge ${deployment.status.toLowerCase()}`}><i />{deployment.status}</span>
                <time>{deployment.time}</time>
                <button className="icon-button" onClick={() => setNotice(`${deployment.project} · ${deployment.hash} — ${deployment.status.toLowerCase()} local sample deployment.`)} aria-label={`View ${deployment.project} deployment details`}><Icon name="more" size={17} /></button>
              </article>
            ))}
          </div>
        )}
        <div className="table-footer">Showing {visible.length} local sample deployments <span>Deployment history is held in this browser session.</span></div>
      </section>
      <section className="panel project-card">
        <div className="project-card-icon"><Icon name="workers" size={20} /></div><div><span className="eyebrow">GET STARTED</span><h2>Build your next edge application</h2><p>Workers run JavaScript, TypeScript, and WebAssembly close to your users. This local reference shows sample project status only.</p></div><button className="button button-secondary" onClick={() => setNotice("Worker quickstart is represented locally in this reference app.")}>Explore Workers <Icon name="arrow" size={15} /></button>
      </section>
    </>
  );
}
