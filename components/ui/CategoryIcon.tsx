import { Clapperboard, Coffee, Dumbbell, Shirt, Sparkles, Store, Utensils, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = { utensils: Utensils, coffee: Coffee, shirt: Shirt, dumbbell: Dumbbell, clapperboard: Clapperboard, sparkles: Sparkles, store: Store };
export const ICON_NAMES = Object.keys(ICONS);

export function CategoryIcon({ name, className = "size-5" }: { name: string; className?: string }) {
  const I = ICONS[name] ?? Store;
  return <I className={className} aria-hidden strokeWidth={1.6} />;
}
