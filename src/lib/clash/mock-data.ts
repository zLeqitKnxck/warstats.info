import type { BattleLogEntry, Clan, ClanWarLog, ClashCard, Player, RiverRace } from "./types";

export const mockCards: ClashCard[] = [
  { id: 26000021, name: "Hog Rider", elixirCost: 4, rarity: "Rare", level: 14, maxLevel: 14 },
  { id: 26000000, name: "Knight", elixirCost: 3, rarity: "Common", level: 14, maxLevel: 14 },
  { id: 28000000, name: "Fireball", elixirCost: 4, rarity: "Rare", level: 14, maxLevel: 14 },
  { id: 28000008, name: "Zap", elixirCost: 2, rarity: "Common", level: 14, maxLevel: 14 },
  { id: 26000014, name: "Musketeer", elixirCost: 4, rarity: "Rare", level: 14, maxLevel: 14 },
  { id: 27000000, name: "Cannon", elixirCost: 3, rarity: "Common", level: 14, maxLevel: 14 },
  { id: 26000010, name: "Skeletons", elixirCost: 1, rarity: "Common", level: 14, maxLevel: 14 },
  { id: 28000011, name: "The Log", elixirCost: 2, rarity: "Legendary", level: 14, maxLevel: 14 },
  { id: 26000030, name: "Miner", elixirCost: 3, rarity: "Legendary", level: 13, maxLevel: 14 },
  { id: 28000009, name: "Poison", elixirCost: 4, rarity: "Epic", level: 13, maxLevel: 14 },
  { id: 26000039, name: "Inferno Dragon", elixirCost: 4, rarity: "Legendary", level: 13, maxLevel: 14 },
  { id: 28000012, name: "Tornado", elixirCost: 3, rarity: "Epic", level: 13, maxLevel: 14 }
];

export const mockPlayer: Player = {
  tag: "#2PP",
  name: "Demo Strategist",
  expLevel: 54,
  trophies: 8750,
  bestTrophies: 9012,
  wins: 12842,
  losses: 8421,
  battleCount: 21263,
  threeCrownWins: 2140,
  challengeCardsWon: 18492,
  tournamentCardsWon: 3294,
  donations: 1230,
  donationsReceived: 980,
  warDayWins: 418,
  clanCardsCollected: 182300,
  arena: { id: 54000018, name: "Legendary Arena" },
  clan: { tag: "#9Q9Q", name: "River Lab" },
  currentDeck: mockCards.slice(0, 8),
  currentFavouriteCard: mockCards[0],
  cards: mockCards,
  badges: [
    { name: "Clan Wars Veteran", level: 8, progress: 420, target: 500 },
    { name: "Deck Master", level: 5, progress: 76, target: 100 },
    { name: "Ladder Grinder", level: 9, progress: 8750, target: 9000 }
  ],
  achievements: [
    { name: "War Day Wins", stars: 3, value: 418, target: 500 },
    { name: "Donate Cards", stars: 3, value: 122430, target: 150000 }
  ]
};

function battle(
  type: string,
  index: number,
  crowns: number,
  opponentCrowns: number,
  cards = mockCards.slice(index % 5, (index % 5) + 8)
): BattleLogEntry {
  const normalizedDeck = cards.length >= 8 ? cards.slice(0, 8) : mockCards.slice(0, 8);
  const date = new Date(Date.now() - index * 1000 * 60 * 90);
  return {
    type,
    battleTime: date.toISOString().replace(/[-:]/g, "").replace(".000Z", ".000Z"),
    arena: { name: index % 3 === 0 ? "Legendary Arena" : "Path of Legends" },
    gameMode: { name: type.includes("Duel") ? "Duel" : "1v1" },
    deckSelection: index % 2 === 0 ? "collection" : "draft",
    team: [
      {
        tag: mockPlayer.tag,
        name: mockPlayer.name,
        crowns,
        startingTrophies: 8600 + index,
        clan: mockPlayer.clan,
        cards: normalizedDeck
      }
    ],
    opponent: [
      {
        tag: `#P${index}Q${index}R`,
        name: `Opponent ${index}`,
        crowns: opponentCrowns,
        startingTrophies: 8550 + index * 3,
        clan: { tag: "#OPP", name: "Opposition" },
        cards: mockCards.slice().reverse().slice(0, 8)
      }
    ]
  };
}

export const mockBattlelog: BattleLogEntry[] = [
  battle("riverRaceDuel", 1, 2, 1),
  battle("riverRacePvP", 2, 1, 0),
  battle("boatBattle", 3, 0, 1),
  battle("PvP", 4, 2, 0),
  battle("riverRaceDuelColosseum", 5, 1, 2),
  battle("PvP", 6, 3, 1),
  battle("riverRacePvP", 7, 2, 1),
  battle("riverRacePvP", 8, 0, 1),
  battle("PvP", 9, 2, 2),
  battle("riverRaceDuel", 10, 2, 0),
  battle("PvP", 11, 1, 0),
  battle("riverRacePvP", 12, 3, 2),
  battle("boatBattle", 13, 1, 0),
  battle("PvP", 14, 0, 1),
  battle("riverRaceDuel", 15, 2, 1),
  battle("PvP", 16, 1, 2),
  battle("riverRacePvP", 17, 2, 0),
  battle("PvP", 18, 2, 1),
  battle("riverRacePvP", 19, 0, 1),
  battle("riverRaceDuel", 20, 2, 0)
];

export const mockClan: Clan = {
  tag: "#9Q9Q",
  name: "River Lab",
  type: "open",
  description: "War-focused analytics test clan. Demo data is clearly marked and safe for local UI work.",
  clanScore: 76200,
  clanWarTrophies: 4230,
  requiredTrophies: 7000,
  donationsPerWeek: 4120,
  members: 48,
  location: { id: 32000006, name: "Germany", isCountry: true, countryCode: "DE" },
  memberList: Array.from({ length: 24 }).map((_, index) => ({
    tag: `#9Q9Q${index}`,
    name: index === 0 ? "Demo Strategist" : `Member ${index + 1}`,
    role: index < 2 ? "leader" : index < 8 ? "coLeader" : "member",
    expLevel: 40 + (index % 15),
    trophies: 8900 - index * 85,
    clanRank: index + 1,
    previousClanRank: index + 2,
    donations: Math.max(0, 420 - index * 12),
    donationsReceived: 160 + index * 4
  }))
};

const participants = mockClan.memberList?.slice(0, 18).map((member, index) => ({
  tag: member.tag,
  name: member.name,
  fame: Math.max(0, 3650 - index * 130),
  repairPoints: index % 4 === 0 ? 240 + index * 8 : 40 + index * 3,
  boatAttacks: index % 5,
  decksUsed: Math.min(16, 16 - (index % 5)),
  decksUsedToday: Math.max(0, 4 - (index % 4))
}));

export const mockRiverRace: RiverRace = {
  state: "warDay",
  seasonId: 84,
  sectionIndex: 2,
  periodIndex: 5,
  clan: {
    tag: mockClan.tag,
    name: mockClan.name,
    rank: 1,
    fame: 51750,
    repairPoints: 4180,
    clanWarTrophies: mockClan.clanWarTrophies,
    participants
  },
  clans: [
    { tag: mockClan.tag, name: mockClan.name, rank: 1, fame: 51750, repairPoints: 4180 },
    { tag: "#RIV2", name: "Pink Current", rank: 2, fame: 48420, repairPoints: 3660 },
    { tag: "#RIV3", name: "Late Push", rank: 3, fame: 44990, repairPoints: 2900 },
    { tag: "#RIV4", name: "Duel Core", rank: 4, fame: 42120, repairPoints: 5120 },
    { tag: "#RIV5", name: "Boat Shift", rank: 5, fame: 38900, repairPoints: 6200 }
  ]
};

export const mockWarLog: ClanWarLog = {
  items: Array.from({ length: 8 }).map((_, index) => ({
    ...mockRiverRace,
    seasonId: 84 - Math.floor(index / 4),
    sectionIndex: 4 - (index % 4),
    clan: {
      ...mockRiverRace.clan,
      rank: (index % 3) + 1,
      fame: 52000 - index * 1650,
      repairPoints: 3800 + index * 220
    },
    clans: mockRiverRace.clans?.map((clan, clanIndex) => ({
      ...clan,
      rank: ((clanIndex + index) % 5) + 1,
      fame: (clan.fame || 0) - index * 950 + clanIndex * 320
    }))
  }))
};
