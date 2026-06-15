import { clamp } from "@/lib/utils";
import type { Clan, ClanWarLog, RiverParticipant, RiverRace, RiverRaceClan } from "@/lib/clash/types";

function contribution(participant: RiverParticipant) {
  return (participant.fame || 0) + (participant.repairPoints || 0);
}

function getClanFromRace(race?: RiverRace | null, clanTag?: string) {
  if (!race) return null;
  const tag = clanTag?.toUpperCase();
  return (
    race.clan ||
    race.clans?.find((clan) => clan.tag?.toUpperCase() === tag) ||
    race.standings?.find((clan) => clan.tag?.toUpperCase() === tag) ||
    null
  );
}

export function buildClanAnalytics(clan: Clan, currentRiverRace?: RiverRace | null, riverRaceLog?: ClanWarLog | null) {
  const current = getClanFromRace(currentRiverRace, clan.tag);
  const participants = current?.participants || [];
  const activeMembers = participants.filter((participant) => contribution(participant) > 0);
  const memberCount = clan.members || clan.memberList?.length || 0;
  const participationRate = memberCount ? (activeMembers.length / memberCount) * 100 : 0;
  const totalFame = participants.reduce((sum, participant) => sum + (participant.fame || 0), 0);
  const totalRepair = participants.reduce((sum, participant) => sum + (participant.repairPoints || 0), 0);
  const avgContribution = activeMembers.length ? (totalFame + totalRepair) / activeMembers.length : 0;

  const sortedParticipants = participants.slice().sort((a, b) => contribution(b) - contribution(a));
  const inactiveMembers =
    clan.memberList?.filter(
      (member) => !participants.some((participant) => participant.tag === member.tag && contribution(participant) > 0)
    ) || [];

  const history =
    riverRaceLog?.items?.map((race, index) => {
      const raceClan = getClanFromRace(race, clan.tag) || (race.clans?.[0] as RiverRaceClan | undefined);
      return {
        week: `W${race.sectionIndex || index + 1}`,
        rank: raceClan?.rank || race.clan?.rank || 0,
        fame: raceClan?.fame || race.clan?.fame || 0,
        repair: raceClan?.repairPoints || race.clan?.repairPoints || 0
      };
    }) || [];

  const clanHealthScore = clamp(
    participationRate * 0.35 +
      Math.min(clan.clanWarTrophies || 0, 5000) / 65 +
      Math.min(avgContribution, 3500) / 60 -
      inactiveMembers.length * 1.5
  );

  return {
    current,
    participants,
    sortedParticipants,
    inactiveMembers: inactiveMembers.slice(0, 12),
    totalFame,
    totalRepair,
    avgContribution,
    participationRate,
    clanHealthScore,
    topPerformers: sortedParticipants.slice(0, 5),
    warHistory: history.reverse(),
    raceCompetitors: currentRiverRace?.clans || currentRiverRace?.standings || [],
    insights: [
      participationRate >= 75
        ? "Strong participation keeps river race pressure high."
        : "Participation is the biggest improvement lever for this clan.",
      totalRepair > totalFame * 0.18
        ? "Repair points are elevated; boat defense pressure should be reviewed."
        : "Repair load looks controlled compared with fame output.",
      inactiveMembers.length > 5
        ? "Several members have no visible current-race contribution."
        : "Inactive member count is currently low."
    ]
  };
}
