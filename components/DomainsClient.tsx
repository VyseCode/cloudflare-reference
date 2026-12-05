"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { readApiError, type Site } from "@/lib/types";

export function DomainsClient() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [domainName, setDomainName] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  async function loadSites() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/domains");
      if (!response.ok) throw new Error(await readApiError(response));
      setSites((await response.json()) as Site[]);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load websites.");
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
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load websites.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visibleSites = useMemo(
    () => sites.filter((site) => site.name.toLowerCase().includes(search.toLowerCase())),
    [sites, search],
  );

  async function addSite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const response = await fetch("/api/domains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: domainName }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      setDomainName("");
      setAdding(false);
      await loadSites();
    } catch (submitError) {
      setFormError(submitError instanceof Error ? submitError.message : "Could not add this website.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="page-heading heading-with-action">
        <div>
          <div className="eyebrow">ACCOUNT</div>
          <h1>Websites</h1>
          <p>Manage the websites in your account.</p>
        </div>
        <button className="button button-primary" onClick={() => { setAdding(true); setFormError(""); }}>
          <Icon name="plus" size={17} /> Add a website
        </button>
      </div>

      <section className="panel sites-panel">
        <div className="panel-toolbar">
          <div><h2>Websites</h2><p>{sites.length} sites in this account</p></div>
          <label className="table-search">
            <Icon name="search" size={16} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search websites" aria-label="Search websites" />
          </label>
        </div>
        {loading ? (
          <div className="loading-state"><span className="spinner" /> Loading websites…</div>
        ) : error ? (
          <div className="error-state"><div><strong>Websites couldn’t load</strong><p>{error}</p></div><button className="button button-secondary" onClick={() => void loadSites()}><Icon name="refresh" size={15} /> Try again</button></div>
        ) : visibleSites.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"><Icon name="globe" size={25} /></span>
            <strong>{sites.length ? "No websites match this search" : "No websites yet"}</strong>
            <p>{sites.length ? "Try a different search term." : "Add a website to start managing DNS and security."}</p>
            {!sites.length && <button className="button button-primary" onClick={() => setAdding(true)}><Icon name="plus" size={16} /> Add a website</button>}
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Website</th><th>Status</th><th>Plan</th><th>Requests today</th><th>Threats blocked</th><th aria-label="Actions" /></tr></thead>
              <tbody>
                {visibleSites.map((site) => (
                  <tr key={site._id}>
                    <td><Link href={`/sites/${site._id}`} className="site-name-cell"><span className="site-favicon"><Icon name="globe" size={15} /></span><span>{site.name}<small>Added to account</small></span><Icon name="external" size={13} className="site-external" /></Link></td>
                    <td><span className={`status-pill ${site.status}`}><i />{site.status === "active" ? "Active" : "Pending setup"}</span></td>
                    <td><span className="plan-tag">{site.plan}</span></td>
                    <td className="numeric-cell">{(site.requestsToday ?? 0).toLocaleString()}</td>
                    <td className="numeric-cell">{(site.threatsBlocked ?? 0).toLocaleString()}</td>
                    <td><Link href={`/sites/${site._id}`} className="row-arrow" aria-label={`Open ${site.name}`}><Icon name="arrow" size={17} /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && !error && sites.length > 0 && <div className="table-footer">Showing {visibleSites.length} of {sites.length} websites</div>}
      </section>

      {adding && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setAdding(false)}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="add-site-title">
            <div className="modal-header"><div><span className="modal-icon"><Icon name="globe" size={19} /></span><h2 id="add-site-title">Add a website</h2></div><button className="icon-button" onClick={() => setAdding(false)} aria-label="Close"><Icon name="close" size={18} /></button></div>
            <p className="modal-description">Enter a domain to add it to this local reference account.</p>
            <form onSubmit={addSite}>
              <label className="form-field"><span>Domain name</span><input autoFocus value={domainName} onChange={(event) => setDomainName(event.target.value)} placeholder="example.com" required /></label>
              {formError && <p className="form-error">{formError}</p>}
              <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setAdding(false)}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? "Adding…" : "Continue"}<Icon name="arrow" size={16} /></button></div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
