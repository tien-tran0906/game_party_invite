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
  title: "CHRISTMAS PARTY",
  subtitle: "LOL × GTA • GAMING THEME",
  hosts: "Milind & Tien",
  dateDisplay: "Saturday, January 9th",
  timeDisplay: "5:00 PM PST",
  // Jan 9, 2027 5:00 PM PST (Lynnwood, WA)
  isoDateTime: "2027-01-09T17:00:00-08:00",
  // Used for calendar invites. Assumed end time: 11:00 PM PST (6 hours).
  durationHours: 6,
  location: {
    shortName: "Apt 26-203 • Lynnwood",
    fullAddress: "15001 35th Ave W, Apt 26-203, Lynnwood, WA 98087",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=15001+35th+Ave+W+Lynnwood+WA+98087",
  },
  games: ["League of Legends", "Grand Theft Auto V / Vice City"],
  foodMenu: [
    {
      id: "spring-rolls",
      code: "01",
      name: "Crispy Spring Rolls",
      gtaTitle: "GOLDEN DRAGON ROLLS",
      subtitle: "STARTER • HAND-ROLLED",
      description:
        "Golden, shattering-crisp wrappers packed with seasoned glass noodles, shredded veggies, and aromatic herbs. Served hot with sweet chili dipping sauce.",
      chefNote: "Tien's signature crunch — perfect fuel between Rift matches.",
      accentColor: "#f59e0b",
      stats: [
        { label: "CRUNCH", value: 98 },
        { label: "FLAVOR", value: 94 },
        { label: "SPEED BUFF", value: 88 },
        { label: "CO-OP SHARE", value: 95 },
      ],
    },
    {
      id: "pasta",
      code: "02",
      name: "Homemade Pasta",
      gtaTitle: "VICE CITY RIGATONI",
      subtitle: "MAIN COURSE • SLOW-SIMMERED",
      description:
        "Al dente pasta tossed in a rich, velvety garlic-herb sauce with caramelized aromatics, cracked black pepper, and freshly grated parmesan.",
      chefNote: "Milind's heavy-hitter main — guaranteed 5-star wanted level.",
      accentColor: "#ff2e93",
      stats: [
        { label: "RICHNESS", value: 96 },
        { label: "HP RESTORE", value: 100 },
        { label: "CARB SHIELD", value: 92 },
        { label: "AURA", value: 90 },
      ],
    },
    {
      id: "flan",
      code: "03",
      name: "Caramel Flan",
      gtaTitle: "HEXTECH GOLD FLAN",
      subtitle: "DESSERT • SILKY CUSTARD",
      description:
        "Velvety vanilla-bean baked custard crowned with a glossy, bittersweet dark amber caramel glaze that melts on the tongue.",
      chefNote: "Victory screen dessert. Smooth enough to tilt your enemies.",
      accentColor: "#0ac8b9",
      stats: [
        { label: "SILKINESS", value: 99 },
        { label: "SWEETNESS", value: 91 },
        { label: "CARAMEL DRIP", value: 97 },
        { label: "VICTORY GG", value: 100 },
      ],
    },
  ] as FoodItem[],
};
