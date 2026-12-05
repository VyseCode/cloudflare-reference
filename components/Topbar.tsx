"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { readApiError, type Site } from "@/lib/types";

const pageNames: Record<string, string> = {
  "/": "Account home",
  "/sites": "Websites",
  "/dns": "DNS",
  "/security": "Security",
  "/analytics": "Analytics",
  "/workers": "Workers & Pages",
  "/settings": "Settings",
};

const searchLinks = [
  { title: "Account overview", href: "/", keywords: "home dashboard" },
  { title: "Websites", href: "/sites", keywords: "sites domains" },
  { title: "DNS records", href: "/dns", keywords: "dns records proxy" },
  { title: "Security rules", href: "/security", keywords: "firewall rules security" },
  { title: "Analytics", href: "/analytics", keywords: "traffic requests analytics" },
  { title: "Workers & Pages", href: "/workers", keywords: "deploy workers pages" },
];

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedDomain, setSelectedDomain] = useState("");
  const [siteError, setSiteError] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/domains")
      .then(async (response) => {
        if (!response.ok) throw new Error(await readApiError(response));
        return (await response.json()) as Site[];
      })
      .then((data) => active && setSites(data))
      .catch((error: unknown) => active && setSiteError(error instanceof Error ? error.message : "Sites unavailable"));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pageName = pathname.startsWith("/sites/") ? "Website overview" : pageNames[pathname] ?? "Cloudflare";
  const selectedFromPath = pathname.startsWith("/sites/") ? pathname.split("/")[2] : "";
  const selectedSite = selectedFromPath || selectedDomain;
  const results = searchLinks.filter((item) =>
    `${item.title} ${item.keywords}`.toLowerCase().includes(searchText.toLowerCase()),
  );

  function changeSite(id: string) {
    setSelectedDomain(id);
    window.dispatchEvent(new CustomEvent("cloudflare-site-change", { detail: id }));
    const query = id ? `?domainId=${encodeURIComponent(id)}` : "";
    if (pathname === "/sites" || pathname.startsWith("/sites/")) {
      router.push(id ? `/sites/${id}` : "/sites");
    } else {
      router.push(`${pathname}${query}`);
    }
  }

  return (
    <>
      <header className="topbar">
        <div className="breadcrumbs">
          <Link href="/" className="crumb-home">Account home</Link>
          <span className="crumb-separator">/</span>
          <span className="crumb-current">{pageName}</span>
        </div>
        <div className="topbar-tools">
          <label className="site-switcher">
            <Icon name="globe" size={16} />
            <select
              aria-label="Select website"
              value={selectedSite}
              onChange={(event) => changeSite(event.target.value)}
              title={siteError || "Switch active website"}
            >
              <option value="">{siteError ? "Sites unavailable" : "All websites"}</option>
              {sites.map((site) => <option value={site._id} key={site._id}>{site.name}</option>)}
            </select>
            <Icon name="chevron" size={14} />
          </label>
          <button className="topbar-search" onClick={() => setSearchOpen(true)} aria-label="Search navigation">
            <Icon name="search" size={17} /><span>Search</span><kbd>⌘ K</kbd>
          </button>
          <Link href="/settings" className="topbar-link">Docs</Link>
          <div className="notification-wrap">
            <button
              className="icon-button notification-button"
              onClick={() => setNotificationsOpen((open) => !open)}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
            >
              <Icon name="bell" size={18} /><i />
            </button>
            {notificationsOpen && (
              <div className="notification-popover">
                <strong>You’re all caught up</strong>
                <p>Important account and site updates will appear here.</p>
                <Link href="/sites" onClick={() => setNotificationsOpen(false)}>View websites <Icon name="arrow" size={14} /></Link>
              </div>
            )}
          </div>
        </div>
      </header>
      {searchOpen && (
        <div className="search-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSearchOpen(false);
        }}>
          <section className="search-dialog" role="dialog" aria-modal="true" aria-label="Search dashboard">
            <div className="search-input-wrap"><Icon name="search" size={19} /><input autoFocus value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search pages and tools…" /><kbd>ESC</kbd></div>
            <div className="search-results">
              {results.length ? results.map((item) => (
                <Link href={item.href} key={item.href} onClick={() => setSearchOpen(false)}>
                  <Icon name="arrow" size={15} /><span>{item.title}</span><kbd>↵</kbd>
                </Link>
              )) : <p className="search-empty">No dashboard pages match “{searchText}”.</p>}
            </div>
            <div className="search-footer">LOCAL DASHBOARD SEARCH <span>Use ↑ ↓ to browse</span></div>
          </section>
        </div>
      )}
    </>
  );
}
