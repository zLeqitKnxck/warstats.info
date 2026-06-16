export type LandingPage = {
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  sections: Array<{ title: string; body: string[] }>;
  faqs?: Array<{ question: string; answer: string }>;
};

export const landingPages: LandingPage[] = [
  {
    slug: "clan-war-stats",
    eyebrow: "CW analytics",
    title: "Clan war stats with transparent derived metrics",
    description:
      "Track recent war battles, river race contribution and clan reliability without inventing data the API does not expose.",
    sections: [
      {
        title: "What this tracker measures",
        body: [
          "WarStats detects recent war-like battles from official battlelog fields, then calculates winrate, average crowns, reliability, participation and deck diversity.",
          "Clan river race endpoints can expose fame, repair points, boat attacks and decks used for participants where the API provides them."
        ]
      },
      {
        title: "What needs historical tracking",
        body: [
          "Long-term war trends, member consistency over months and trophy history need scheduled snapshots after launch.",
          "The app is structured so a database can later store those snapshots without changing the public dashboards."
        ]
      }
    ],
    faqs: [
      {
        question: "Are War Impact and CW Reliability official values?",
        answer: "No. They are clearly labeled derived metrics calculated from public API data."
      },
      {
        question: "Can this show every historical war battle?",
        answer: "Not before tracking starts. The official battlelog only returns recent battles."
      }
    ]
  },
  {
    slug: "deck-stats",
    eyebrow: "Decks",
    title: "Deck stats from current deck and recent battlelog",
    description:
      "Analyze current decks, recent deck usage, winrate, average elixir, four-card cycle and archetype heuristics.",
    sections: [
      {
        title: "Deck quality without magic numbers",
        body: [
          "Deck quality combines recent winrate, usage count, role coverage and cycle efficiency.",
          "Archetypes such as Cycle, Beatdown, Control, Bait, Bridge Spam, Siege and Graveyard are heuristic labels, not official classifications."
        ]
      },
      {
        title: "Copy-ready workflows",
        body: [
          "Deck copy links are prepared from card IDs when the official API provides them.",
          "Missing card icons fall back to clean neutral tiles so the UI remains stable."
        ]
      }
    ]
  },
  {
    slug: "player-stats",
    eyebrow: "Players",
    title: "Player stats lookup for tags, battles and cards",
    description:
      "Search a player tag to inspect trophies, wins, losses, cards, badges, clan, deck and recent battle history.",
    sections: [
      {
        title: "Public profile coverage",
        body: [
          "The player page shows profile fields exposed by the official API: trophies, best trophies, wins, losses, donations, deck, cards, badges and achievements when available.",
          "Private account login, hidden data and automation are intentionally not used."
        ]
      }
    ]
  },
  {
    slug: "best-war-decks",
    eyebrow: "War decks",
    title: "Best war decks from recent API-visible battles",
    description:
      "Find which decks are performing best in recent war-like battles for a player and where more data is needed.",
    sections: [
      {
        title: "Recent form first",
        body: [
          "War deck rankings are based on battlelog rows that look like river race, duel or boat battles.",
          "The page avoids global claims unless a future historical dataset supports them."
        ]
      }
    ]
  },
  {
    slug: "clan-war-tracker",
    eyebrow: "Clan tracker",
    title: "Clan war tracker for river race leaders",
    description:
      "Inspect current river race, warlog timeline, member contribution, activity signals and clan health.",
    sections: [
      {
        title: "Leader-friendly signals",
        body: [
          "The clan dashboard highlights MVP candidates, participation rate, race-data coverage and contribution distribution.",
          "Insight boxes summarize what appears strong or weak based on currently available API fields."
        ]
      }
    ]
  },
  {
    slug: "tools",
    eyebrow: "Tools",
    title: "Tools for player, clan, deck and CW analysis",
    description:
      "A command-style search, compare tool, favorites, share cards and export-ready dashboards are prepared for launch.",
    sections: [
      {
        title: "Current tools",
        body: [
          "Use player lookup, clan lookup, compare pages, rankings, AI deck builder suggestions and deck copy actions.",
          "Favorites and recent searches are saved locally in the browser only."
        ]
      },
      {
        title: "Planned tools",
        body: [
          "Shareable player cards, exports, alerts and premium historical analysis are documented in the roadmap."
        ]
      }
    ]
  },
  {
    slug: "about",
    eyebrow: "About",
    title: "About WarStats",
    description:
      "WarStats is an unofficial analytics site for players and clans, designed around legal data access and transparent limitations.",
    sections: [
      {
        title: "Product principles",
        body: [
          "Use official API data, label derived metrics, avoid forbidden scraping and keep the UI fast, readable and trustworthy.",
          "The brand name intentionally avoids protected Supercell or game trademarks in the domain."
        ]
      }
    ]
  },
  {
    slug: "privacy",
    eyebrow: "Legal",
    title: "Privacy Policy",
    description:
      "Privacy template for launch, including API usage, local storage, analytics and future ads.",
    sections: [
      {
        title: "Data we process",
        body: [
          "Player and clan tags entered into the search are public identifiers used to request public API data.",
          "Recent searches, favorites and consent preferences may be stored locally in your browser."
        ]
      },
      {
        title: "Ads and analytics readiness",
        body: [
          "Google AdSense and analytics are not active until publisher IDs and consent tooling are configured.",
          "Replace this template with jurisdiction-specific legal text before production launch."
        ]
      }
    ]
  },
  {
    slug: "terms",
    eyebrow: "Legal",
    title: "Terms of Use",
    description: "Terms template for an unofficial public stats website.",
    sections: [
      {
        title: "Unofficial service",
        body: [
          "This site is unofficial and is not endorsed by Supercell.",
          "Do not use this service for cheats, automation, account trading, private servers or any activity that violates game or platform terms."
        ]
      },
      {
        title: "No warranty",
        body: [
          "Stats may be delayed, incomplete or unavailable because they depend on public API responses.",
          "Derived metrics are informational and should be interpreted with the transparency notes shown in the UI."
        ]
      }
    ]
  },
  {
    slug: "contact",
    eyebrow: "Contact",
    title: "Contact",
    description: "Contact template for support, legal and partnership messages.",
    sections: [
      {
        title: "Before launch",
        body: [
          "Replace this page with your real support email, imprint details where required and privacy contact.",
          "Suggested inboxes: support@warstats.info, legal@warstats.info and partnerships@warstats.info."
        ]
      }
    ]
  },
  {
    slug: "fan-content-policy",
    eyebrow: "Policy",
    title: "Fan Content Policy and asset rules",
    description:
      "Visible unofficial disclaimer and practical rules for legal use of Supercell-related content.",
    sections: [
      {
        title: "Unofficial disclaimer",
        body: [
          "This content is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy.",
          "The footer includes this notice on every page."
        ]
      },
      {
        title: "Asset usage",
        body: [
          "Use only official API-provided images, official fan kit assets under policy, or original neutral artwork.",
          "Do not register domains or social handles containing Supercell trademarks or game names without written agreement."
        ]
      }
    ]
  }
];

export function getLandingPage(slug: string) {
  return landingPages.find((page) => page.slug === slug);
}
