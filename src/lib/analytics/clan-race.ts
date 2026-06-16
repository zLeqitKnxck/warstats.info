import { normalizeTag } from "../clash/tags";
import type { Clan, ClanMember, RiverParticipant, RiverRace, RiverRaceClan } from "../clash/types";

export type RaceStatus = "Contributed" | "No contribution yet" | "No race data";

export type MemberRaceContribution = ClanMember & {
  participant?: RiverParticipant;
  fame: number | null;
  repairPoints: number | null;
  warContribution: number | null;
  raceStatus: RaceStatus;
  hasRaceData: boolean;
  boatAttacks?: number;
  decksUsed?: number;
  decksUsedToday?: number;
};

export type RiverRaceRank = {
  rank: number;
  total: number;
  source: "api" | "calculated";
};

export function participantContribution(participant: RiverParticipant) {
  const fame = typeof participant.fame === "number" ? participant.fame : null;
  const repairPoints =
    typeof participant.repairPoints === "number" ? participant.repairPoints : null;
  if (fame === null && repairPoints === null) return null;
  return (fame || 0) + (repairPoints || 0);
}

export function getRaceClanList(race?: RiverRace | null) {
  if (!race) return [];
  if (race.clans?.length) return race.clans;
  if (race.standings?.length) return race.standings;
  return race.clan ? [race.clan] : [];
}

export function findCurrentRaceClan(race?: RiverRace | null, clanTag?: string) {
  const wanted = normalizeTag(clanTag || "");
  if (!wanted) return null;

  return (
    getRaceClanList(race).find((raceClan) => normalizeTag(raceClan.tag || "") === wanted) || null
  );
}

export function calculateRiverRaceRank(
  race?: RiverRace | null,
  clanTag?: string
): RiverRaceRank | null {
  const raceClans = getRaceClanList(race);
  const wanted = normalizeTag(clanTag || "");
  const target = raceClans.find((raceClan) => normalizeTag(raceClan.tag || "") === wanted);
  if (!target || !raceClans.length) return null;

  if (typeof target.rank === "number") {
    return { rank: target.rank, total: raceClans.length, source: "api" };
  }

  // The API can omit rank on current race rows. In that case, derive a display
  // rank from the current race clan list: fame desc, finishTime asc, then API order.
  const sorted = raceClans
    .map((raceClan, index) => ({ raceClan, index }))
    .sort((a, b) => {
      const fameDelta = (b.raceClan.fame || 0) - (a.raceClan.fame || 0);
      if (fameDelta) return fameDelta;
      if (a.raceClan.finishTime && b.raceClan.finishTime) {
        return a.raceClan.finishTime.localeCompare(b.raceClan.finishTime);
      }
      return a.index - b.index;
    });
  const rank = sorted.findIndex((item) => normalizeTag(item.raceClan.tag || "") === wanted) + 1;
  return rank > 0 ? { rank, total: raceClans.length, source: "calculated" } : null;
}

export function joinClanMembersWithRaceParticipants(clan: Clan, raceClan?: RiverRaceClan | null) {
  const currentMembers = clan.memberList || [];
  const participants = raceClan?.participants || [];
  const participantByTag = new Map(
    participants
      .filter((participant) => participant.tag)
      .map((participant) => [normalizeTag(participant.tag || ""), participant])
  );
  const memberTags = new Set(currentMembers.map((member) => normalizeTag(member.tag)));

  const members = currentMembers.map((member) => {
    const participant = participantByTag.get(normalizeTag(member.tag));
    const fame = participant && typeof participant.fame === "number" ? participant.fame : null;
    const repairPoints =
      participant && typeof participant.repairPoints === "number" ? participant.repairPoints : null;
    const hasRaceData = Boolean(participant) && (fame !== null || repairPoints !== null);
    const warContribution = hasRaceData ? (fame || 0) + (repairPoints || 0) : null;
    const raceStatus: RaceStatus =
      warContribution === null
        ? "No race data"
        : warContribution > 0
          ? "Contributed"
          : "No contribution yet";

    return {
      ...member,
      participant,
      fame,
      repairPoints,
      warContribution,
      raceStatus,
      hasRaceData,
      boatAttacks: participant?.boatAttacks,
      decksUsed: participant?.decksUsed,
      decksUsedToday: participant?.decksUsedToday
    } satisfies MemberRaceContribution;
  });

  const formerParticipants = participants.filter(
    (participant) => participant.tag && !memberTags.has(normalizeTag(participant.tag))
  );

  return { members, formerParticipants };
}

export function calculateParticipation(
  members: MemberRaceContribution[],
  memberCount: number,
  hasRaceParticipants: boolean
) {
  if (!memberCount || !hasRaceParticipants) return null;
  const participantsWithContribution = members.filter(
    (member) => member.warContribution !== null && member.warContribution > 0
  ).length;
  return (participantsWithContribution / memberCount) * 100;
}
