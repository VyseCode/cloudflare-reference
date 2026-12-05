"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { readApiError, type SecurityRule } from "@/lib/types";

function RuleForm({
  rule,
  onClose,
  onSaved,
}: {
  rule: SecurityRule | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name")),
      expression: String(form.get("expression")),
      action: String(form.get("action")),
      enabled: form.get("enabled") === "on",
    };
    setSaving(true);
    setError("");
    try {
      const response = await fetch(rule ? `/api/security-rules/${rule._id}` : "/api/security-rules", {
        method: rule ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      await onSaved();
      onClose();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this rule.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card rule-modal" role="dialog" aria-modal="true" aria-labelledby="rule-modal-title">
        <div className="modal-header"><div><span className="modal-icon security-modal-icon"><Icon name="security" size={19} /></span><h2 id="rule-modal-title">{rule ? "Edit security rule" : "Create custom rule"}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button></div>
        <p className="modal-description">Use a rule expression to control how matching requests are handled.</p>
        <form onSubmit={submit}>
          <label className="form-field"><span>Rule name</span><input name="name" required minLength={2} maxLength={80} defaultValue={rule?.name ?? ""} placeholder="Block suspicious traffic" /></label>
          <label className="form-field"><span>When incoming requests match…</span><textarea name="expression" required minLength={3} maxLength={500} defaultValue={rule?.expression ?? ""} placeholder={'(ip.geoip.country eq "XX")'} rows={3} /></label>
          <label className="form-field"><span>Then take action…</span><select name="action" defaultValue={rule?.action ?? "Block"}><option>Block</option><option>Managed Challenge</option><option>JS Challenge</option><option>Skip</option></select></label>
          <label className="form-check-field"><input name="enabled" type="checkbox" defaultChecked={rule?.enabled ?? true} /><span><strong>Enable this rule</strong><small>Rule takes effect immediately in this local demo.</small></span></label>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? "Saving…" : rule ? "Save changes" : "Create rule"}<Icon name="check" size={16} /></button></div>
        </form>
      </section>
    </div>
  );
}

export function SecurityClient() {
  const [rules, setRules] = useState<SecurityRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalRule, setModalRule] = useState<SecurityRule | null>(null);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadRules() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/security-rules");
      if (!response.ok) throw new Error(await readApiError(response));
      setRules((await response.json()) as SecurityRule[]);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load security rules.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/security-rules")
      .then(async (response) => {
        if (!response.ok) throw new Error(await readApiError(response));
        return (await response.json()) as SecurityRule[];
      })
      .then((data) => { if (active) setRules(data); })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load security rules.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function toggleRule(rule: SecurityRule) {
    try {
      const response = await fetch(`/api/security-rules/${rule._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !rule.enabled }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      await loadRules();
      setNotice(`${rule.name} ${rule.enabled ? "disabled" : "enabled"}.`);
    } catch (toggleError) {
      setError(toggleError instanceof Error ? toggleError.message : "Could not update this rule.");
    }
  }

  const enabledCount = rules.filter((rule) => rule.enabled).length;

  return (
    <>
      <div className="page-heading heading-with-action">
        <div><div className="eyebrow">SECURITY</div><h1>Security rules</h1><p>Control which requests reach your websites with custom rules.</p></div>
        <button className="button button-primary" onClick={() => { setCreating(true); setModalRule(null); }}><Icon name="plus" size={17} /> Create rule</button>
      </div>
      <div className="security-summary">
        <div><span className="security-summary-icon"><Icon name="shield" size={19} /></span><span><small>Rules enabled</small><strong>{loading ? "—" : `${enabledCount} of ${rules.length}`}</strong></span></div>
        <div><span className="security-summary-icon purple"><Icon name="activity" size={19} /></span><span><small>Requests matched today</small><strong>{loading ? "—" : rules.reduce((sum, rule) => sum + (rule.enabled ? rule.matches : 0), 0).toLocaleString()}</strong></span></div>
        <div className="security-summary-note"><Icon name="lock" size={16} /><span>Rules are evaluated from top to bottom.</span></div>
      </div>
      {notice && <div className="success-notice"><Icon name="check" size={15} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><Icon name="close" size={14} /></button></div>}
      <section className="panel security-panel">
        <div className="panel-toolbar">
          <div><h2>Custom rules</h2><p>Rules evaluate incoming requests and apply your chosen action.</p></div>
          <button className="button button-secondary" onClick={() => void loadRules()} aria-label="Refresh security rules"><Icon name="refresh" size={15} /> Refresh</button>
        </div>
        {loading ? <div className="loading-state"><span className="spinner" /> Loading security rules…</div> : error ? (
          <div className="error-state"><div><strong>Security rules couldn’t load</strong><p>{error}</p></div><button className="button button-secondary" onClick={() => void loadRules()}><Icon name="refresh" size={15} /> Try again</button></div>
        ) : rules.length === 0 ? (
          <div className="empty-state"><span className="empty-icon security-empty"><Icon name="shield" size={24} /></span><strong>No custom rules yet</strong><p>Create a rule to block, challenge, or allow traffic using a match expression.</p><button className="button button-primary" onClick={() => setCreating(true)}><Icon name="plus" size={15} /> Create your first rule</button></div>
        ) : (
          <div className="rule-list">
            {rules.map((rule, index) => (
              <article className={`rule-row${rule.enabled ? "" : " rule-disabled"}`} key={rule._id}>
                <div className="rule-order">{String(index + 1).padStart(2, "0")}<span>::</span></div>
                <div className="rule-main">
                  <div className="rule-title"><strong>{rule.name}</strong><span className={`rule-state ${rule.enabled ? "enabled" : "disabled"}`}><i />{rule.enabled ? "Enabled" : "Disabled"}</span></div>
                  <code className="rule-expression">{rule.expression}</code>
                  <div className="rule-meta"><span><small>Action</small><strong className={`action-chip ${rule.action.toLowerCase().replaceAll(" ", "-")}`}>{rule.action}</strong></span><span><small>Matches today</small><strong>{rule.matches.toLocaleString()}</strong></span><span><small>Scope</small><strong>All websites</strong></span></div>
                </div>
                <div className="rule-actions">
                  <button className="icon-button" onClick={() => { setModalRule(rule); setCreating(false); }} aria-label={`Edit ${rule.name}`}><Icon name="edit" size={15} /></button>
                  <button className="button button-secondary toggle-rule-button" onClick={() => void toggleRule(rule)}>{rule.enabled ? "Disable" : "Enable"}</button>
                </div>
              </article>
            ))}
          </div>
        )}
        {!loading && !error && rules.length > 0 && <div className="table-footer">Showing {rules.length} custom rules <span>Changes are stored in the local database.</span></div>}
      </section>
      <div className="security-tip"><span className="tip-icon"><Icon name="zap" size={17} /></span><p><strong>Tip:</strong> Start with a managed challenge for suspicious traffic before using a block action. You can edit or disable a rule at any time.</p><Link href="/settings" aria-label="Rule documentation"><Icon name="arrow" size={15} /></Link></div>
      {(creating || modalRule) && <RuleForm rule={modalRule} onClose={() => { setCreating(false); setModalRule(null); }} onSaved={async () => { await loadRules(); setNotice("Security rule saved."); }} />}
    </>
  );
}
