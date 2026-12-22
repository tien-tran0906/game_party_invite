/**
 * Characters shown on the "dress up" hologram. Drop each image into
 * public/images/dressup/ with the file name below. Missing files are skipped.
 *
 * Best results: a full-body PNG with a transparent background ("render" or "cutout").
 * Set `cutout: false` for images with a background; their edges get faded out instead.
 */
export interface Costume {
  id: string;
  name: string;
  game: string;
  src: string;
  cutout: boolean;
  accent: string;
}

export const COSTUMES: Costume[] = [
  { id: "jason-lucia", name: "Jason & Lucia", game: "GTA VI", src: "/images/crew-poster.jpg", cutout: false, accent: "#c77dff" },
  { id: "amumu", name: "Dumpling Darlings Amumu", game: "League of Legends", src: "/images/dressup/Dumpling_Darlings_Amumu_Ruby.webp", cutout: true, accent: "#ff2e93" },
  { id: "caitlyn", name: "Caitlyn", game: "League of Legends", src: "/images/dressup/caitlyn.png", cutout: true, accent: "#0ac8b9" },
  { id: "jinx", name: "Jinx", game: "League of Legends", src: "/images/dressup/jinx.png", cutout: true, accent: "#ff2e93" },
  { id: "mario", name: "Mario", game: "Super Mario", src: "/images/dressup/mario.png", cutout: true, accent: "#ef4444" },
  { id: "ahri", name: "Ahri", game: "League of Legends", src: "/images/dressup/ahri.png", cutout: true, accent: "#c8aa6e" },
  { id: "link", name: "Link", game: "The Legend of Zelda", src: "/images/dressup/link.png", cutout: true, accent: "#4ade80" },
  { id: "galio", name: "Galio", game: "League of Legends", src: "/images/dressup/galio.png", cutout: true, accent: "#f7e48a" },
  { id: "pikachu", name: "Pikachu", game: "Pokémon", src: "/images/dressup/pikachu.png", cutout: true, accent: "#facc15" },
];
