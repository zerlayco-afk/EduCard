"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toggleFavourite } from "@/lib/actions/public";

export function FavouriteButton({ partnerId, initial, signedIn, returnTo, compact = false }: { partnerId: string; initial: boolean; signedIn: boolean; returnTo: string; compact?: boolean }) {
  const [fav, setFav] = useState(initial);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const cls = compact ? "grid size-10 place-items-center rounded-full border border-white/15 bg-navy-950/80 backdrop-blur transition hover:border-gold" : "btn-quiet";
  if (!signedIn)
    return (
      <Link href={`/login?next=${encodeURIComponent(returnTo)}`} className={cls} aria-label="Sign in to save this partner">
        <Heart className="size-4" /> {!compact && "Save to favourites"}
      </Link>
    );
  return (
    <span className="inline-flex flex-col items-start">
      <button
        className={cls}
        aria-pressed={fav}
        aria-label={fav ? "Remove from favourites" : "Save to favourites"}
        disabled={pending}
        onClick={() =>
          start(async () => {
            setErr("");
            const r = await toggleFavourite(partnerId);
            if (r.error) setErr(r.error);
            else setFav(Boolean(r.favourite));
          })
        }
      >
        <Heart className={`size-4 ${fav ? "fill-gold text-gold" : ""}`} /> {!compact && (fav ? "Saved" : "Save to favourites")}
      </button>
      {err && <span role="alert" className="mt-1 text-[12px] text-danger">{err}</span>}
    </span>
  );
}
