export interface FoodItem {
  id: "spring-rolls" | "pasta" | "flan";
  code: string;
  name: string;
  gtaTitle: string;
  subtitle: string;
  description: string;
  chefNote: string;
  accentColor: string;
  stats: {
    label: string;
    value: number; // 0-100
  }[];
}

export const PARTY_CONFIG = {
  title: "NEW YEAR'S HOUSE PARTY",
  subtitle: "LOL × GTA • GAMING THEME",
  hosts: "Milind & Tien",
  dateDisplay: "Saturday, January 9th",
  timeDisplay: "5:00 PM PST",
  // Jan 9, 2027 5:00 PM PST (Lynnwood, WA)
  isoDateTime: "2027-01-09T17:00:00-08:00",
  // Used for calendar invites. Assumed end time: 11:00 PM PST (6 hours).
  durationHours: 6,
  location: {
    shortName: "Apt 28-103 • Lynnwood",
    fullAddress: "15001 35th Ave W, Apt 28-103, Lynnwood, WA 98087",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=15001+35th+Ave+W+Lynnwood+WA+98087",
  },
  games: ["League of Legends", "Grand Theft Auto V / Vice City"],
  foodMenu: [
    {
      id: "spring-rolls",
      code: "01",
      name: "Franks & Puffs",
      gtaTitle: "WELCOME DROP: BACON-WRAPPED FRANKS + PUFF PASTRY BITES",
      subtitle: "APPETIZERS • WITH WELCOME DRINKS",
      description:
        "Tien's smoky bacon-wrapped franks straight off the grill, plus Milind's flaky puff pastry bites — passed around with your first round of welcome drinks.",
      chefNote: "Grab a drink, grab a bite — the lobby's open.",
      accentColor: "#f59e0b",
      stats: [
        { label: "CRUNCH", value: 98 },
        { label: "FLAVOR", value: 94 },
        { label: "DRINK PAIRING", value: 88 },
        { label: "CO-OP SHARE", value: 95 },
      ],
    },
    {
      id: "pasta",
      code: "02",
      name: "Chicken Biryani & Taco Bar",
      gtaTitle: "SPICE DISTRICT BIRYANI + TACO BAR",
      subtitle: "MAIN COURSE • BUILD YOUR OWN",
      description:
        "Fragrant chicken biryani layered with saffron rice, paired with a build-your-own taco bar loaded with all the fixings — pick a lane or load up both.",
      chefNote: "Milind simmers the biryani low and slow while Tien stacks the taco bar — two chefs, one main course, zero truce.",
      accentColor: "#ff2e93",
      stats: [
        { label: "RICHNESS", value: 96 },
        { label: "SPICE LEVEL", value: 80 },
        { label: "TACO SHIELD", value: 92 },
        { label: "AURA", value: 90 },
      ],
    },
    {
      id: "flan",
      code: "03",
      name: "Yogurt Parfait Bowl",
      gtaTitle: "VICTORY SCREEN PARFAIT",
      subtitle: "DESSERT • LAYERED & LIGHT",
      description:
        "Creamy yogurt layered with fresh fruit and crunchy granola — a lighter victory lap after Baron's been served.",
      chefNote: "Victory screen dessert — light, fresh, and still tilts your enemies.",
      accentColor: "#0ac8b9",
      stats: [
        { label: "CREAMINESS", value: 99 },
        { label: "SWEETNESS", value: 85 },
        { label: "GRANOLA CRUNCH", value: 97 },
        { label: "VICTORY GG", value: 100 },
      ],
    },
  ] as FoodItem[],
};
