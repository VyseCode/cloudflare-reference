"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { readApiError, type DnsRecord, type Site } from "@/lib/types";

const recordTypes = ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SRV"] as const;
type DnsFormProps = {
  record: DnsRecord | null;
  sites: Site[];
  defaultDomainId: string;
  onClose: () => void;
  onSaved: () => Promise<void>;
};

function recordDomainId(record: DnsRecord | null) {
  if (!record) return "";
  return typeof record.domainId === "string" ? record.domainId : record.domainId._id;
}

function DnsRecordForm({ record, sites, defaultDomainId, onClose, onSaved }: DnsFormProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const type = String(form.get("type"));
    const payload = {
      domainId: String(form.get("domainId")),
      name: String(form.get("name")),
      type,
      content: String(form.get("content")),
      ttl: Number(form.get("ttl")),
      proxied: form.get("proxied") === "on" && ["A", "AAAA", "CNAME"].includes(type),
      ...(type === "MX" || type === "SRV" ? { priority: Number(form.get("priority") || 0) } : {}),
    };
    setSaving(true);
    setError("");
    try {
      const response = await fetch(record ? `/api/dns-records/${record._id}` : "/api/dns-records", {
        method: record ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      await onSaved();
      onClose();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this DNS record.");
    } finally {
      setSaving(false);
    }
  }

  const currentType = record?.type ?? "A";
  const proxySupported = ["A", "AAAA", "CNAME"].includes(currentType);

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card dns-modal" role="dialog" aria-modal="true" aria-labelledby="dns-modal-title">
        <div className="modal-header"><div><span className="modal-icon dns-modal-icon"><Icon name="dns" size={19} /></span><h2 id="dns-modal-title">{record ? "Edit DNS record" : "Add DNS record"}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button></div>
        <p className="modal-description">{record ? "Update the record details and save your changes." : "Create a DNS record for one of your websites."}</p>
        <form onSubmit={save}>
          <div className="form-grid two-col">
            <label className="form-field"><span>Type</span><select name="type" defaultValue={record?.type ?? "A"} onChange={(event) => {
              const checkbox = document.querySelector<HTMLInputElement>("#dns-proxied");
              if (checkbox && !["A", "AAAA", "CNAME"].includes(event.target.value)) checkbox.checked = false;
            }}>{recordTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label className="form-field"><span>Name</span><input name="name" required defaultValue={record?.name ?? ""} placeholder="@ or www" /></label>
          </div>
          <label className="form-field"><span>IPv4 address or target</span><input name="content" required defaultValue={record?.content ?? ""} placeholder="192.0.2.1 or target.example.com" /></label>
          <div className="form-grid two-col">
            <label className="form-field"><span>TTL</span><select name="ttl" defaultValue={String(record?.ttl ?? 300)}><option value="60">1 minute</option><option value="300">5 minutes</option><option value="1800">30 minutes</option><option value="3600">1 hour</option><option value="7200">2 hours</option></select></label>
            <label className="form-field"><span>Priority <small>(MX / SRV)</small></span><input name="priority" type="number" min="0" defaultValue={record?.priority ?? 10} /></label>
          </div>
          <label className="proxy-control">
            <input id="dns-proxied" name="proxied" type="checkbox" defaultChecked={record?.proxied ?? true} disabled={!proxySupported} />
            <span className="proxy-control-copy"><strong>Proxy status</strong><small>{proxySupported ? "Route traffic through the Cloudflare network." : "Proxy is available for A, AAAA, and CNAME records."}</small></span>
            <span className={`proxy-badge ${proxySupported ? ((record?.proxied ?? true) ? "proxied" : "") : ""}`}><i />{proxySupported ? ((record?.proxied ?? true) ? "Proxied" : "DNS only") : "Unavailable"}</span>
          </label>
          {!record && <label className="form-field"><span>Website</span><select name="domainId" defaultValue={defaultDomainId} required>{sites.map((site) => <option key={site._id} value={site._id}>{site.name}</option>)}</select></label>}
          {record && <input type="hidden" name="domainId" value={recordDomainId(record)} />}
          {error && <p className="form-error">{error}</p>}
          <div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving || sites.length === 0 && !record}>{saving ? "Saving…" : "Save record"}<Icon name="check" size={16} /></button></div>
        </form>
      </section>
    </div>
  );
}

export function DnsClient({ initialDomainId = "" }: { initialDomainId?: string }) {
  const [sites, setSites] = useState<Site[]>([]);
  const [records, setRecords] = useState<DnsRecord[]>([]);
  const [selectedDomain, setSelectedDomain] = useState(initialDomainId);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All types");
  const [editing, setEditing] = useState<DnsRecord | null>(null);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const onSiteChange = (event: Event) => {
      const nextId = (event as CustomEvent<string>).detail;
      setSelectedDomain(nextId);
    };
    window.addEventListener("cloudflare-site-change", onSiteChange);
    return () => window.removeEventListener("cloudflare-site-change", onSiteChange);
  }, []);

  async function loadSites() {
    const response = await fetch("/api/domains");
    if (!response.ok) throw new Error(await readApiError(response));
    const nextSites = (await response.json()) as Site[];
    setSites(nextSites);
    setSelectedDomain((current) => current && nextSites.some((site) => site._id === current) ? current : nextSites[0]?._id ?? "");
  }

  async function loadRecords() {
    setLoading(true);
    setError("");
    try {
      await loadSites();
      const response = await fetch("/api/dns-records");
      if (!response.ok) throw new Error(await readApiError(response));
      setRecords((await response.json()) as DnsRecord[]);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load DNS records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      try {
        const [siteResponse, recordResponse] = await Promise.all([
          fetch("/api/domains"),
          fetch("/api/dns-records"),
        ]);
        if (!siteResponse.ok) throw new Error(await readApiError(siteResponse));
        if (!recordResponse.ok) throw new Error(await readApiError(recordResponse));
        const nextSites = (await siteResponse.json()) as Site[];
        const nextRecords = (await recordResponse.json()) as DnsRecord[];
        if (!active) return;
        setSites(nextSites);
        setSelectedDomain((current) =>
          current && nextSites.some((site) => site._id === current)
            ? current
            : initialDomainId && nextSites.some((site) => site._id === initialDomainId)
              ? initialDomainId
              : nextSites[0]?._id ?? "",
        );
        setRecords(nextRecords);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load DNS records.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void initialize();
    return () => { active = false; };
  }, [initialDomainId]);

  const selectedSite = sites.find((site) => site._id === selectedDomain);
  const visibleRecords = useMemo(() => records.filter((record) => {
    const belongsToDomain = !selectedDomain || recordDomainId(record) === selectedDomain;
    const matchesSearch = `${record.name} ${record.content} ${record.type}`.toLowerCase().includes(search.toLowerCase());
    return belongsToDomain && matchesSearch && (typeFilter === "All types" || record.type === typeFilter);
  }), [records, selectedDomain, search, typeFilter]);

  async function toggleProxy(record: DnsRecord) {
    setNotice("");
    try {
      const response = await fetch(`/api/dns-records/${record._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domainId: recordDomainId(record), name: record.name, type: record.type,
          content: record.content, ttl: record.ttl, proxied: !record.proxied, priority: record.priority,
        }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      await loadRecords();
      setNotice(`Proxy status updated for ${record.name}.`);
    } catch (toggleError) {
      setError(toggleError instanceof Error ? toggleError.message : "Could not update proxy status.");
    }
  }

  async function deleteRecord(record: DnsRecord) {
    if (!window.confirm(`Delete the ${record.type} record “${record.name}”?`)) return;
    try {
      const response = await fetch(`/api/dns-records/${record._id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await readApiError(response));
      await loadRecords();
      setNotice(`${record.name} was deleted.`);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this record.");
    }
  }

  return (
    <>
      <div className="page-heading heading-with-action">
        <div><div className="eyebrow">NETWORK</div><h1>DNS</h1><p>Manage DNS records and proxy settings for your websites.</p></div>
        <button className="button button-primary" onClick={() => setAdding(true)} disabled={!sites.length}><Icon name="plus" size={17} /> Add record</button>
      </div>
      <div className="dns-summary-row">
        <div className="dns-selected-site"><span className="site-favicon"><Icon name="globe" size={15} /></span><label><small>Website</small><select value={selectedDomain} onChange={(event) => setSelectedDomain(event.target.value)} aria-label="Filter DNS records by website"><option value="">All websites</option>{sites.map((site) => <option key={site._id} value={site._id}>{site.name}</option>)}</select></label><Icon name="chevron" size={14} /></div>
        <div className="dns-summary-stats"><span><strong>{loading ? "—" : records.length}</strong> records</span><span className="summary-divider" /><span><i className="proxy-dot" /> Proxy is on</span></div>
      </div>
      {notice && <div className="success-notice"><Icon name="check" size={15} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><Icon name="close" size={14} /></button></div>}
      <section className="panel dns-panel">
        <div className="panel-toolbar">
          <div><h2>DNS records</h2><p>Records control how your website routes traffic.</p></div>
          <div className="table-actions">
            <label className="table-search"><Icon name="search" size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search records" aria-label="Search DNS records" /></label>
            <label className="select-filter"><Icon name="filter" size={15} /><select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} aria-label="Filter by record type"><option>All types</option>{recordTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
            <button className="button button-secondary refresh-button" onClick={() => void loadRecords()} aria-label="Refresh DNS records"><Icon name="refresh" size={15} /></button>
          </div>
        </div>
        {loading ? <div className="loading-state"><span className="spinner" /> Loading DNS records…</div> : error ? (
          <div className="error-state"><div><strong>DNS records couldn’t load</strong><p>{error}</p></div><button className="button button-secondary" onClick={() => void loadRecords()}><Icon name="refresh" size={15} /> Try again</button></div>
        ) : !sites.length ? (
          <div className="empty-state"><span className="empty-icon"><Icon name="globe" size={24} /></span><strong>Add a website before creating DNS records</strong><p>Your DNS records are connected to a website in your account.</p><Link className="button button-primary" href="/sites"><Icon name="plus" size={15} /> Add a website</Link></div>
        ) : visibleRecords.length === 0 ? (
          <div className="empty-state"><span className="empty-icon"><Icon name="dns" size={24} /></span><strong>{records.length ? "No records match these filters" : "No DNS records yet"}</strong><p>{records.length ? "Adjust your search or record type filter." : `Create the first DNS record for ${selectedSite?.name ?? "your website"}.`}</p>{!records.length && <button className="button button-primary" onClick={() => setAdding(true)}><Icon name="plus" size={15} /> Add record</button>}</div>
        ) : (
          <div className="table-scroll">
            <table className="data-table dns-table">
              <thead><tr><th>Type</th><th>Name</th><th>Content</th><th>Proxy status</th><th>TTL</th><th aria-label="Record actions" /></tr></thead>
              <tbody>{visibleRecords.map((record) => (
                <tr key={record._id}>
                  <td><span className="record-type">{record.type}</span></td>
                  <td className="dns-name">{record.name}<small>{typeof record.domainId === "string" ? "" : record.domainId.name}</small></td>
                  <td><span className="dns-content">{record.content}</span>{record.priority !== undefined && <small className="dns-priority">Priority {record.priority}</small>}</td>
                  <td><button className={`proxy-toggle ${record.proxied ? "is-proxied" : ""}`} onClick={() => void toggleProxy(record)} aria-label={`Turn proxy ${record.proxied ? "off" : "on"} for ${record.name}`} aria-pressed={record.proxied}><span className="proxy-cloud"><Icon name="globe" size={13} /></span><span>{record.proxied ? "Proxied" : "DNS only"}</span><i /></button></td>
                  <td className="ttl-cell">{record.ttl === 300 ? "Auto" : `${record.ttl}s`}</td>
                  <td><div className="row-actions"><button className="icon-button" onClick={() => setEditing(record)} aria-label={`Edit ${record.name}`}><Icon name="edit" size={15} /></button><button className="icon-button danger-icon" onClick={() => void deleteRecord(record)} aria-label={`Delete ${record.name}`}><Icon name="trash" size={15} /></button></div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {!loading && !error && visibleRecords.length > 0 && <div className="table-footer">Showing {visibleRecords.length} of {records.filter((record) => !selectedDomain || recordDomainId(record) === selectedDomain).length} records <span>Changes apply to this local demo only.</span></div>}
      </section>
      <div className="dns-help-card"><span className="help-card-icon"><Icon name="help" size={19} /></span><div><strong>New to DNS?</strong><p>DNS translates domain names into the addresses computers use to connect. Proxied records add Cloudflare’s local demo edge protection.</p></div><Link href="/settings" className="text-link">Learn the basics <Icon name="arrow" size={14} /></Link></div>
      {(adding || editing) && <DnsRecordForm record={editing} sites={sites} defaultDomainId={selectedDomain || sites[0]?._id || ""} onClose={() => { setAdding(false); setEditing(null); }} onSaved={async () => { await loadRecords(); setNotice("DNS record saved."); }} />}
    </>
  );
}
