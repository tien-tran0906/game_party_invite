export interface QuestPhase {
  phase: string;
  timeRange: string;
  title: string;
  description: string;
  theme: "lol" | "gta";
  accent: string;
}

export const QUEST_TIMELINE: QuestPhase[] = [
  {
    phase: "Phase I • Spawn & Buffs",
    timeRange: "5:00 – 6:30 PM",
    title: "Arrival, Drinks & Appetizers",
    description:
      "Walk in, claim your Summoner name tag, grab a welcome drink, and dig into Tien's bacon-wrapped frankies and Milind's puff pastry bites while the squad assembles.",
    theme: "lol",
    accent: "#0ac8b9",
  },
  {
    phase: "Phase II • Ranked Arena",
    timeRange: "6:30 – 7:30 PM",
    title: "Trivia, Games & Dress-Up Judging",
    description:
      "League lore trivia and mystery mini-games, with the dress-up hologram crowning the best costume of the night.",
    theme: "gta",
    accent: "#ff2e93",
  },
  {
    phase: "Phase III • Baron Feast",
    timeRange: "7:30 – 9:00 PM",
    title: "The Grand Summoner's Dinner",
    description:
      "Refill HP and mana with chicken biryani and a build-your-own taco bar, then cool down with a yogurt parfait bowl for dessert — the full GTA 3D menu comes out.",
    theme: "lol",
    accent: "#c8aa6e",
  },
  {
    phase: "Phase IV • Overtime",
    timeRange: "9:00 – 11:00 PM",
    title: "Afterparty / Nexus Overtime",
    description:
      "Chill on the couch with the K/DA playlist, run it back on games, or stay locked in as the night evolves into overtime.",
    theme: "gta",
    accent: "#9d4edd",
  },
];
