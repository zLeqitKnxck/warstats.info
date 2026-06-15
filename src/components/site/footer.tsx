import Link from "next/link";

import { siteConfig } from "@/lib/site";

const links = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/contact", label: "Contact" },
  { href: "/fan-content-policy", label: "Fan Content Policy" },
  { href: "/about", label: "About" }
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/30">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_auto] lg:px-8">
        <div>
          <p className="text-lg font-black text-white">{siteConfig.name}</p>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-400">{siteConfig.disclaimer}</p>
          <p className="mt-2 text-xs text-zinc-600">
            {siteConfig.name} uses public API data and derived analytics. It does not request account login,
            credentials, private servers or automation access.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm font-semibold text-zinc-400 lg:justify-end">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="focus-ring rounded-md hover:text-white">
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
