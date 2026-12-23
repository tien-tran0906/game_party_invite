import type { LucideIcon } from "lucide-react";
import { Zap, Sparkles, Shield, Flame, Car, Crosshair, Star, Swords } from "lucide-react";

/**
 * Costumes shown on the holographic dress-up carousel.
 *
 * `src` is optional: drop a full-body photo (ideally a transparent-background
 * cutout PNG) into public/images/dressup/ with that file name and the card
 * switches from the holo-emblem placeholder to the real photo automatically.
 * Until a photo exists, `theme` + `icon` + `accent` render an original
 * holographic crest instead.
 *
 * Beyond this static seed list, DressUpStage also calls /api/dressup, which
 * scans public/images/dressup/ at request time and returns one entry per
 * image file found there that isn't already claimed by a `src` below (see
 * that route for naming/accent rules). Those discovered entries won't have
 * `theme`/`icon`/`tagline` — the carousel falls back to a neutral placeholder
 * look for them instead of a themed one.
 */
export interface Costume {
  id: string;
  name: string;
  game: string;
  tagline?: string;
  accent: string;
  theme?: "lol" | "gta";
  icon?: LucideIcon;
  src?: string;
  cutout?: boolean;
}

export const COSTUMES: Costume[] = [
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
    id: "jinx",
    name: "Jinx",
    game: "League of Legends",
    tagline: "Zaun's Loose Cannon",
    accent: "#ff2e93",
    theme: "lol",
    icon: Zap,
    src: "/images/dressup/Jinx.jpeg",
    cutout: false,
  },
  {
    id: "miss-fortune",
    name: "Miss Fortune",
    game: "League of Legends",
    tagline: "Bounty Hunter",
    accent: "#f43f5e",
    theme: "lol",
    icon: Crosshair,
    src: "/images/dressup/Miss_Fortune.jpg",
    cutout: false,
  },
  {
    id: "franklin",
    name: "Franklin",
    game: "Grand Theft Auto V",
    tagline: "Los Santos OG",
    accent: "#4ade80",
    theme: "gta",
    icon: Car,
    src: "/images/dressup/Franklin.jpeg",
    cutout: false,
  },
  {
    id: "link",
    name: "Link",
    game: "The Legend of Zelda",
    tagline: "Hero of Hyrule",
    accent: "#22c55e",
    theme: "lol",
    icon: Swords,
    src: "/images/dressup/Link.jpeg",
    cutout: false,
  },
  {
    id: "amumu",
    name: "Amumu",
    game: "League of Legends",
    tagline: "The Sad Mummy",
    accent: "#2dd4bf",
    theme: "lol",
    icon: Sparkles,
    src: "/images/dressup/Amumu.jpg",
    cutout: false,
  },
  {
    id: "caitlyn",
    name: "Caitlyn",
    game: "League of Legends",
    tagline: "The Sheriff of Piltover",
    accent: "#5b8dd9",
    theme: "lol",
    icon: Crosshair,
    src: "/images/dressup/Caitlyn.png",
    cutout: false,
  },
  {
    id: "mario",
    name: "Mario",
    game: "Super Mario",
    tagline: "Mushroom Kingdom MVP",
    accent: "#ef4444",
    theme: "gta",
    icon: Star,
    src: "/images/dressup/MARIO.jpeg",
    cutout: false,
  },
  {
    id: "pikachu",
    name: "Pikachu",
    game: "Pokémon",
    tagline: "Electric Mouse Menace",
    accent: "#facc15",
    theme: "gta",
    icon: Zap,
    src: "/images/dressup/pikachu.jpg",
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
    src: "/images/dressup/ahri.jpeg",
    cutout: false,
  },
  {
    id: "vi",
    name: "Vi",
    game: "League of Legends",
    tagline: "Piltover Enforcer",
    accent: "#0ac8b9",
    theme: "lol",
    icon: Shield,
    src: "/images/dressup/Vi.jpeg",
    cutout: false,
  },
];
