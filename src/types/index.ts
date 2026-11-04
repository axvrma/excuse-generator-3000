export const categories = [
  "work",
  "meetings",
  "college",
  "family",
  "social",
  "technology",
  "random",
] as const;
export const tones = [
  "believable",
  "dramatic",
  "corporate",
  "ridiculous",
  "passive-aggressive",
] as const;
export type Category = (typeof categories)[number];
export type Tone = (typeof tones)[number];
export type GenerationSource = "local" | "remote";
export interface Excuse {
  id: string;
  text: string;
  category: Category;
  tone: Tone;
  source: GenerationSource;
  legendary?: boolean;
}
export interface HistoryEntry {
  excuse: Excuse;
  createdAt: number;
}
export interface SavedFavorite extends HistoryEntry {
  savedAt: number;
}
export interface LocalData {
  version: 1;
  favorites: SavedFavorite[];
  history: HistoryEntry[];
  theme: "light" | "dark" | "system";
  online: boolean;
}
export const categoryLabels: Record<Category, string> = {
  work: "Work",
  meetings: "Meetings",
  college: "College",
  family: "Family",
  social: "Social Plans",
  technology: "Technology",
  random: "Absolutely Random",
};
export const toneLabels: Record<Tone, string> = {
  believable: "Believable",
  dramatic: "Dramatic",
  corporate: "Corporate",
  ridiculous: "Ridiculous",
  "passive-aggressive": "Passive-Aggressive",
};
