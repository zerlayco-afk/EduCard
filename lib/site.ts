/** Public, non-secret settings shared by server and client code. */
export const SITE = {
  name: "EduCard",
  slogan: "Save More. Live Better.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  description:
    "EduCard is a 2 AZN membership card with 10–15% discounts at cafés, restaurants, clothing stores, gyms and entertainment venues across Azerbaijan.",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
};

/** Programme numbers. Read on the server from env with safe defaults; pass to client components as props. */
export function programme() {
  const num = (v: string | undefined, d: number) => (v && Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
  return {
    priceAzn: num(process.env.MEMBERSHIP_PRICE_AZN, 2),
    rewardAzn: num(process.env.REFERRAL_REWARD_AZN, 1),
    holdDays: num(process.env.REFERRAL_HOLD_DAYS, 14),
    dailyCap: num(process.env.REFERRAL_DAILY_CAP, 20),
    validDays: process.env.MEMBERSHIP_VALID_DAYS ? num(process.env.MEMBERSHIP_VALID_DAYS, 365) : null,
  };
}

export const azn = (minor: number) => `${(minor / 100).toFixed(minor % 100 === 0 ? 0 : 2)} AZN`;

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/partners", label: "Partners" },
  { href: "/#benefits", label: "Benefits" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/referral", label: "Referral" },
  { href: "/about", label: "About Us" },
] as const;

/** Opens turn-by-turn directions in the visitor's maps app (Google Maps handles both web and mobile). */
export const directionsUrl = (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
