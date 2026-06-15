export const siteConfig = {
  name: "WarStats",
  domain: "warstats.info",
  description:
    "Clan War analytics built for serious players. Track wars, analyze decks and improve faster using legal Clash Royale API data.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://warstats.info",
  ogImage: "/assets/generated/analytics-hero.png",
  disclaimer:
    "This content is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy."
};

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/clan-war-stats", label: "CW Stats" },
  { href: "/deck-stats", label: "Decks" },
  { href: "/rankings", label: "Rankings" },
  { href: "/compare", label: "Compare" },
  { href: "/tools", label: "Tools" }
];
