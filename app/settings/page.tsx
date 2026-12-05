import Link from "next/link";
import { Icon } from "@/components/Icon";

export default function SettingsPage() {
  return (
    <>
      <div className="page-heading"><div className="eyebrow">ACCOUNT</div><h1>Settings</h1><p>Local reference account preferences and app information.</p></div>
      <section className="panel settings-panel">
        <div className="settings-section-title"><span className="settings-icon"><Icon name="settings" size={18} /></span><div><h2>Reference environment</h2><p>This dashboard runs locally and stores DNS and security data in MongoDB.</p></div></div>
        <div className="settings-row"><div><strong>Account</strong><small>Acme Studio · Local demo account</small></div><span className="settings-value">Single-user preview</span></div>
        <div className="settings-row"><div><strong>Database</strong><small>Configured with the local MONGODB_URI environment variable.</small></div><code className="settings-value code-value">cloudflare_ref</code></div>
        <div className="settings-row"><div><strong>Network access</strong><small>App and API bind to the loopback interface only.</small></div><span className="status-pill active"><i /> Local only</span></div>
        <div className="settings-row"><div><strong>External services</strong><small>No Cloudflare account, credentials, or remote API connections.</small></div><span className="settings-value">Not connected</span></div>
      </section>
      <section className="panel settings-panel">
        <div className="settings-section-title"><span className="settings-icon"><Icon name="globe" size={18} /></span><div><h2>Manage your websites</h2><p>Jump directly to your local site and network settings.</p></div></div>
        <div className="settings-shortcuts">
          <Link href="/sites"><span><Icon name="sites" size={18} />Websites</span><Icon name="arrow" size={16} /></Link>
          <Link href="/dns"><span><Icon name="dns" size={18} />DNS records</span><Icon name="arrow" size={16} /></Link>
          <Link href="/security"><span><Icon name="security" size={18} />Security rules</span><Icon name="arrow" size={16} /></Link>
          <Link href="/workers"><span><Icon name="workers" size={18} />Workers & Pages</span><Icon name="arrow" size={16} /></Link>
        </div>
      </section>
      <div className="reference-disclaimer"><Icon name="help" size={16} /> Cloudflare-inspired reference UI for local development. It is not affiliated with Cloudflare and does not modify real websites or DNS.</div>
    </>
  );
}
