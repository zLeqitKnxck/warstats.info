/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
let createJiti;
try {
  createJiti = require("jiti");
} catch {
  createJiti = require("../node_modules/.pnpm/node_modules/jiti");
}

const jiti = createJiti(__filename, { interopDefault: true });
const {
  calculateParticipation,
  calculateRiverRaceRank,
  findCurrentRaceClan,
  joinClanMembersWithRaceParticipants
} = jiti("../src/lib/analytics/clan-race.ts");
const { normalizeTag } = jiti("../src/lib/clash/tags.ts");

const clan = {
  tag: "#Q29JCG0Q",
  name: "WarStats Test",
  members: 2,
  memberList: [
    { tag: "#AAA111", name: "Current One", clanRank: 1, trophies: 8000, donations: 10 },
    { tag: "#BBB222", name: "Current Two", clanRank: 2, trophies: 7600, donations: 0 }
  ]
};

const race = {
  clans: [
    {
      tag: "#OPP999",
      name: "Opponent",
      fame: 9000,
      participants: [{ tag: "#OPP111", name: "Opponent Player", fame: 9000, repairPoints: 0 }]
    },
    {
      tag: "#Q29JCG0Q",
      name: "WarStats Test",
      fame: 1200,
      participants: [
        { tag: "#AAA111", name: "Current One", fame: 1100, repairPoints: 100 },
        { tag: "#BBB222", name: "Current Two", fame: 0, repairPoints: 0 },
        { tag: "#OLD333", name: "Former Member", fame: 700, repairPoints: 0 }
      ]
    }
  ]
};

assert.equal(normalizeTag("%23q29jcg0q"), "Q29JCG0Q");

const currentRaceClan = findCurrentRaceClan(race, "q29jcg0q");
assert.equal(currentRaceClan?.tag, "#Q29JCG0Q");

const joined = joinClanMembersWithRaceParticipants(clan, currentRaceClan);
assert.equal(joined.members.length, 2);
assert.equal(joined.formerParticipants.length, 1);
assert.equal(joined.members[0].warContribution, 1200);
assert.equal(joined.members[0].raceStatus, "Contributed");
assert.equal(joined.members[1].warContribution, 0);
assert.equal(joined.members[1].raceStatus, "No contribution yet");
assert.equal(
  joined.members.some((member) => member.tag === "#OPP111"),
  false
);

assert.equal(calculateParticipation(joined.members, clan.memberList.length, true), 50);
assert.equal(calculateParticipation(joined.members, clan.memberList.length, false), null);

const calculatedRank = calculateRiverRaceRank(race, clan.tag);
assert.deepEqual(calculatedRank, { rank: 2, total: 2, source: "calculated" });

const apiRank = calculateRiverRaceRank(
  {
    clans: [
      { tag: "#Q29JCG0Q", name: "WarStats Test", rank: 1, fame: 100 },
      { tag: "#OPP999", name: "Opponent", rank: 2, fame: 200 }
    ]
  },
  clan.tag
);
assert.deepEqual(apiRank, { rank: 1, total: 2, source: "api" });

console.log("Clan race utility tests passed.");
