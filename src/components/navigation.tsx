"use client";

import { Activity, CandlestickChart, FlaskConical, Gauge, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", name: "Pulpit", icon: LayoutDashboard },
  { href: "/spolka", name: "Spółka", icon: CandlestickChart },
  { href: "/ryzyko", name: "Ryzyko", icon: Gauge },
  { href: "/stres-testy", name: "Stres-testy", icon: FlaskConical },
];

export function Navigation() {
  const path = usePathname();
  return (
    <aside className="sidebar">
      <Link href="/" className="brand">
        <span className="brand-icon"><Activity size={21} aria-hidden="true" /></span>
        <span>Panel ryzyka<small>PORTFEL AKCJI USA</small></span>
      </Link>
      <nav aria-label="Nawigacja główna">
        <p className="nav-caption">ANALIZA</p>
        {links.map(({ href, name, icon: Icon }) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
            <Icon size={17} aria-hidden="true" />{name}
          </Link>
        ))}
      </nav>
      <div className="sidebar-note">
        <span className="status-dot" aria-hidden="true" />
        <div>Dane historyczne<small>Tryb offline</small></div>
      </div>
    </aside>
  );
}
