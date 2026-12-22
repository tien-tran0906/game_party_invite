import type { LucideIcon } from "lucide-react";
import { Zap, Sparkles, Shield, Flame, Car } from "lucide-react";

/**
 * Costumes shown on the holographic dress-up carousel.
 *
 * `src` is optional: drop a full-body cutout PNG (transparent background) into
 * public/images/dressup/ with that file name and the card switches from the
 * holo-emblem placeholder to the real photo automatically. We can't ship
 * official character art here (Riot's and Rockstar's characters are
 * copyrighted, and fan art carries the same restriction) — until a photo
 * exists, `theme` + `icon` + `accent` render an original holographic crest
 * instead.
 */
export interface Costume {
  id: string;
  name: string;
  game: string;
  tagline: string;
  accent: string;
  theme: "lol" | "gta";
  icon: LucideIcon;
  src?: string;
  cutout?: boolean;
}

export const COSTUMES: Costume[] = [
  {
    id: "jinx",
    name: "Jinx",
    game: "League of Legends",
    tagline: "Zaun's Loose Cannon",
    accent: "#ff2e93",
    theme: "lol",
    icon: Zap,
    src: "/images/dressup/jinx.png",
    cutout: true,
  },
  {
    id: "jason-lucia",
    name: "Jason & Lucia",
    game: "Grand Theft Auto VI",
    tagline: "Vice City Duo",
    accent: "#9d4edd",
    theme: "gta",
    icon: Flame,
    src: "/images/crew-poster.jpg",
    cutout: false,
  },
  {
    id: "ahri",
    name: "Ahri",
    game: "League of Legends",
    tagline: "Nine-Tailed Idol",
    accent: "#c8aa6e",
    theme: "lol",
    icon: Sparkles,
    src: "/images/dressup/ahri.png",
    cutout: true,
  },
  {
    id: "franklin",
    name: "Franklin",
    game: "Grand Theft Auto V",
    tagline: "Los Santos OG",
    accent: "#4ade80",
    theme: "gta",
    icon: Car,
    src: "/images/dressup/franklin.png",
    cutout: true,
  },
  {
    id: "vi",
    name: "Vi",
    game: "League of Legends",
    tagline: "Piltover Enforcer",
    accent: "#0ac8b9",
    theme: "lol",
    icon: Shield,
    src: "/images/dressup/vi.png",
    cutout: true,
  },
];
