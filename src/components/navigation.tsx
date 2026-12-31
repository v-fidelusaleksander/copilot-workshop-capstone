"use client";

import { CandlestickChart, FlaskConical, Gauge, Shield } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", name: "Pulpit", icon: Gauge },
  { href: "/spolka", name: "Spółka", icon: CandlestickChart },
  { href: "/ryzyko", name: "Ryzyko", icon: Shield },
  { href: "/stres-testy", name: "Stres-testy", icon: FlaskConical },
];

export function Navigation() {
  const path = usePathname();
  return (
    <nav className="site-nav" aria-label="Nawigacja główna">
      {links.map(({ href, name, icon: Icon }) => (
        <Link key={href} href={href} aria-current={path === href || path.startsWith(`${href}/`) ? "page" : undefined}>
          <Icon size={17} aria-hidden="true" />{name}
        </Link>
      ))}
    </nav>
  );
}
