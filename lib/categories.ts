/** Display metadata for the built-in categories. Admin-created categories fall back to DEFAULT_ART. */
export type CategoryArt = { from: string; to: string; glow: string };

export const CATEGORY_ART: Record<string, CategoryArt> = {
  restaurants: { from: "#3a1d12", to: "#0b1526", glow: "#f0a35a" },
  cafes: { from: "#2c1c12", to: "#0a1424", glow: "#d9a46c" },
  clothing: { from: "#1d2236", to: "#0a1324", glow: "#c9b48a" },
  gyms: { from: "#12202e", to: "#060f1d", glow: "#8fb3d9" },
  cinemas: { from: "#2e0f17", to: "#0a1222", glow: "#e8b65c" },
  entertainment: { from: "#1c1436", to: "#08111f", glow: "#b49cf0" },
};
export const DEFAULT_ART: CategoryArt = { from: "#13233d", to: "#071426", glow: "#e8b65c" };
export const artFor = (slug: string) => CATEGORY_ART[slug] ?? DEFAULT_ART;

/** Optional photography: drop files at /public/images/categories/<slug>.jpg and list the slug here. */
export const CATEGORY_PHOTOS: Record<string, string> = {};
