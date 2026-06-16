import { clamp } from "@/lib/utils";
import type { Clan, ClanWarLog, RiverRace } from "@/lib/clash/types";
import {
  calculateParticipation,
  calculateRiverRaceRank,
  findCurrentRaceClan,
  getRaceClanList,
  joinClanMembersWithRaceParticipants,
  participantContribution
} from "./clan-race";

export function buildClanAnalytics(
  clan: Clan,
  currentRiverRace?: RiverRace | null,
  riverRaceLog?: ClanWarLog | null
) {
  const current = findCurrentRaceClan(currentRiverRace, clan.tag);
  const raceRank = calculateRiverRaceRank(currentRiverRace, clan.tag);
  const memberCount = clan.memberList?.length || clan.members || 0;
  const { members: memberRaceRows, formerParticipants } = joinClanMembersWithRaceParticipants(
    clan,
    current
  );
  const participants = memberRaceRows.filter((member) => member.hasRaceData);
  const contributedMembers = memberRaceRows.filter(
    (member) => member.warContribution !== null && member.warContribution > 0
  );
  const noContributionMembers = memberRaceRows.filter(
    (member) => member.warContribution !== null && member.warContribution === 0
  );
  const membersWithoutRaceData = memberRaceRows.filter((member) => member.warContribution === null);
  const sortedParticipants = participants
    .slice()
    .sort((a, b) => (b.warContribution || 0) - (a.warContribution || 0));
  const topPerformers = sortedParticipants.filter((member) => (member.warContribution || 0) > 0);
  const rawRaceParticipants = current?.participants || [];
  const hasRaceParticipants = Boolean(current?.participants);

  const totalFame =
    typeof current?.fame === "number"
      ? current.fame
      : rawRaceParticipants.length
        ? rawRaceParticipants.reduce((sum, participant) => sum + (participant.fame || 0), 0)
        : null;
  const totalRepair =
    typeof current?.repairPoints === "number"
      ? current.repairPoints
      : rawRaceParticipants.length
        ? rawRaceParticipants.reduce((sum, participant) => sum + (participant.repairPoints || 0), 0)
        : null;
  const avgContribution = contributedMembers.length
    ? contributedMembers.reduce((sum, member) => sum + (member.warContribution || 0), 0) /
      contributedMembers.length
    : hasRaceParticipants
      ? 0
      : null;
  const participationRate = calculateParticipation(
    memberRaceRows,
    memberCount,
    hasRaceParticipants
  );

  const history =
    riverRaceLog?.items?.map((race, index) => {
      const raceClan = findCurrentRaceClan(race, clan.tag);
      const rank = calculateRiverRaceRank(race, clan.tag);
      return {
        week: `W${race.sectionIndex || index + 1}`,
        rank: rank?.rank || raceClan?.rank || 0,
        fame: raceClan?.fame || 0,
        repair: raceClan?.repairPoints || 0
      };
    }) || [];

  const clanHealthScore =
    participationRate === null || avgContribution === null
      ? null
      : clamp(
          participationRate * 0.35 +
            Math.min(clan.clanWarTrophies || 0, 5000) / 65 +
            Math.min(avgContribution, 3500) / 60 -
            membersWithoutRaceData.length * 0.35
        );

  const raceCompetitors = getRaceClanList(currentRiverRace);
  const totalRaceParticipantsCount = raceCompetitors.reduce(
    (sum, raceClan) => sum + (raceClan.participants?.length || 0),
    0
  );

  return {
    current,
    raceRank,
    participants,
    rawRaceParticipants,
    sortedParticipants,
    memberRaceRows,
    contributedMembers,
    noContributionMembers,
    membersWithoutRaceData,
    formerRaceParticipants: formerParticipants,
    totalFame,
    totalRepair,
    avgContribution,
    participationRate,
    clanHealthScore,
    topPerformers: topPerformers.slice(0, 5),
    warHistory: history.reverse(),
    raceCompetitors,
    diagnostics: {
      clanTag: clan.tag,
      matchedRiverRaceClanTag: current?.tag || null,
      clanMemberCount: memberCount,
      matchedRaceParticipantsCount: rawRaceParticipants.length,
      totalRaceParticipantsCount,
      joinedMembersCount: participants.length,
      unmatchedMembersCount: membersWithoutRaceData.length,
      formerRaceParticipantsCount: formerParticipants.length
    },
    insights: [
      participationRate === null
        ? "Current race participant rows are not available for this clan."
        : participationRate >= 75
          ? "Strong current-member contribution keeps river race pressure high."
          : "Current-member contribution is the biggest improvement lever.",
      totalRepair !== null && totalFame !== null && totalRepair > totalFame * 0.18
        ? "Repair points are elevated; boat defense pressure should be reviewed."
        : "Repair load looks controlled compared with fame output.",
      membersWithoutRaceData.length
        ? `${membersWithoutRaceData.length} current members have no visible current-race row; this is not treated as inactivity.`
        : "Every current member has a visible current-race row."
    ]
  };
}

export { participantContribution };
