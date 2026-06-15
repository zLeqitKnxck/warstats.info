export type ApiMeta = {
  source: "official-api" | "mock";
  cache: "hit" | "miss" | "none";
  refreshedAt: string;
  limitations: string[];
};

export type ClashImage = {
  medium?: string;
  evolutionMedium?: string;
};

export type ClashCard = {
  id: number;
  name: string;
  level?: number;
  maxLevel?: number;
  count?: number;
  rarity?: string;
  elixirCost?: number;
  iconUrls?: ClashImage;
};

export type ClashClanSummary = {
  tag: string;
  name: string;
  badgeId?: number;
};

export type ClashArena = {
  id?: number;
  name?: string;
};

export type PlayerBadge = {
  name: string;
  level?: number;
  maxLevel?: number;
  progress?: number;
  target?: number;
};

export type PlayerAchievement = {
  name: string;
  stars?: number;
  value?: number;
  target?: number;
  info?: string;
};

export type Player = {
  tag: string;
  name: string;
  expLevel?: number;
  trophies?: number;
  bestTrophies?: number;
  wins?: number;
  losses?: number;
  battleCount?: number;
  threeCrownWins?: number;
  challengeCardsWon?: number;
  tournamentCardsWon?: number;
  donations?: number;
  donationsReceived?: number;
  warDayWins?: number;
  clanCardsCollected?: number;
  role?: string;
  arena?: ClashArena;
  clan?: ClashClanSummary;
  currentDeck?: ClashCard[];
  currentFavouriteCard?: ClashCard;
  cards?: ClashCard[];
  badges?: PlayerBadge[];
  achievements?: PlayerAchievement[];
  leagueStatistics?: Record<string, unknown>;
};

export type BattleParticipant = {
  tag?: string;
  name?: string;
  startingTrophies?: number;
  crowns?: number;
  kingTowerHitPoints?: number;
  princessTowersHitPoints?: number[];
  clan?: ClashClanSummary;
  cards?: ClashCard[];
};

export type BattleLogEntry = {
  type?: string;
  battleTime?: string;
  isLadderTournament?: boolean;
  arena?: ClashArena;
  gameMode?: { id?: number; name?: string };
  deckSelection?: string;
  team?: BattleParticipant[];
  opponent?: BattleParticipant[];
};

export type ClanMember = {
  tag: string;
  name: string;
  role?: string;
  expLevel?: number;
  trophies?: number;
  clanRank?: number;
  previousClanRank?: number;
  donations?: number;
  donationsReceived?: number;
};

export type Clan = {
  tag: string;
  name: string;
  type?: string;
  description?: string;
  badgeId?: number;
  clanScore?: number;
  clanWarTrophies?: number;
  requiredTrophies?: number;
  donationsPerWeek?: number;
  members?: number;
  location?: { id?: number; name?: string; isCountry?: boolean; countryCode?: string };
  memberList?: ClanMember[];
};

export type RiverParticipant = {
  tag?: string;
  name?: string;
  fame?: number;
  repairPoints?: number;
  boatAttacks?: number;
  decksUsed?: number;
  decksUsedToday?: number;
};

export type RiverRaceClan = {
  tag?: string;
  name?: string;
  fame?: number;
  repairPoints?: number;
  rank?: number;
  finishTime?: string;
  clanWarTrophies?: number;
  participants?: RiverParticipant[];
};

export type RiverRace = {
  state?: string;
  seasonId?: number;
  sectionIndex?: number;
  periodIndex?: number;
  clan?: RiverRaceClan;
  clans?: RiverRaceClan[];
  standings?: RiverRaceClan[];
  periodLogs?: Array<{ items?: RiverRaceClan[]; standings?: RiverRaceClan[] }>;
};

export type ClanWarLog = {
  items?: RiverRace[];
  paging?: { cursors?: { after?: string; before?: string } };
};

export type PlayerBundle = {
  player: Player;
  battlelog: BattleLogEntry[];
  cards: ClashCard[];
  meta: ApiMeta;
};

export type ClanBundle = {
  clan: Clan;
  currentRiverRace?: RiverRace | null;
  riverRaceLog?: ClanWarLog | null;
  warLog?: ClanWarLog | null;
  meta: ApiMeta;
};

export type RankingBundle = {
  players: Player[];
  clans: Clan[];
  locations: Array<{ id: number; name: string; isCountry?: boolean; countryCode?: string }>;
  meta: ApiMeta;
};
