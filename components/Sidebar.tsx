"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";

const groups: { label: string; links: { label: string; href: string; icon: IconName }[] }[] = [
  {
    label: "Account",
    links: [
      { label: "Overview", href: "/", icon: "overview" },
      { label: "Websites", href: "/sites", icon: "sites" },
    ],
  },
  {
    label: "Selected website",
    links: [
      { label: "DNS", href: "/dns", icon: "dns" },
      { label: "Security", href: "/security", icon: "security" },
      { label: "Analytics", href: "/analytics", icon: "analytics" },
      { label: "Workers & Pages", href: "/workers", icon: "workers" },
    ],
  },
  {
    label: "Manage",
    links: [
      { label: "Traffic rules", href: "/security?tab=rules", icon: "rules" },
      { label: "Settings", href: "/settings", icon: "settings" },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sidebar">
      <Link href="/" className="brand" aria-label="Cloudflare reference home">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 26" fill="none">
            <path d="M22.7 8.3A9.1 9.1 0 0 0 5.2 11 6.6 6.6 0 0 0 6 24h18.8a5.2 5.2 0 0 0 0-10.4h-.6a7.7 7.7 0 0 0-1.5-5.3Z" fill="currentColor" />
            <path d="M10 17h13.8a2.8 2.8 0 0 1 0 5.6H8.1" stroke="#25282e" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </span>
        <span className="brand-word">cloudflare</span>
        <span className="brand-dev">REFERENCE</span>
      </Link>

      <label className="account-switcher">
        <span className="account-avatar">A</span>
        <span className="account-copy">
          <span className="muted-label">Account</span>
          <select aria-label="Select account" defaultValue="Acme Studio">
            <option>Acme Studio</option>
            <option>Personal sandbox</option>
            <option>Bright Press</option>
          </select>
        </span>
        <Icon name="chevron" size={15} />
      </label>

      <div className="sidebar-scroll">
        {groups.map((group) => (
          <div className="nav-group" key={group.label}>
            <div className="nav-heading">{group.label}</div>
            {group.links.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : link.href === "/security?tab=rules"
                    ? false
                    : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  className={`nav-link${active ? " active" : ""}`}
                  href={link.href}
                  key={link.href}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon name={link.icon} size={17} />
                  <span>{link.label}</span>
                  {link.label === "DNS" && <span className="nav-count">4</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className="sidebar-bottom">
        <Link href="/settings" className="nav-link"><Icon name="help" size={17} /><span>Help & support</span><Icon name="external" size={14} /></Link>
        <div className="sidebar-account">
          <div className="user-avatar">AS</div>
          <div className="user-meta"><strong>Alex Morgan</strong><span>alex@acme.studio</span></div>
          <Icon name="more" size={17} />
        </div>
      </div>
    </aside>
  );
}
