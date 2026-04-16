import { createRng, hashString } from "@/lib/seeded-random";
import { formatUsPhone } from "@/lib/format-phone";
import type { RawLeadResult } from "@/types/providers";
import type { SearchInput } from "@/types/lead";

const NAME_PREFIXES = [
  "Summit",
  "BrightPath",
  "Northline",
  "Harbor",
  "Redwood",
  "Evergreen",
  "Crescent",
  "Ironwood",
  "Lighthouse",
  "Meridian",
  "Oakview",
  "Riverstone",
  "Skyline",
  "TrueNorth",
  "Willow",
  "Apex",
  "BlueRidge",
  "Cornerstone",
  "Granite",
  "Pioneer",
] as const;

const NAME_SUFFIXES = [
  "Dental Studio",
  "Family Dentistry",
  "Med Spa",
  "Legal Group",
  "Roofing Co",
  "Wellness Center",
  "Auto Care",
  "Property Group",
  "Financial Partners",
  "Home Services",
  "Clinic",
  "Therapy Collective",
  "Construction",
  "IT Solutions",
  "Marketing Lab",
  "Boutique",
  "Partners",
  "Advisors",
  "Studio",
  "Group",
] as const;

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 28);
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)]!;
}

function digitsFromSeed(seed: string, n: number): string {
  let s = "";
  for (let i = 0; i < n; i++) {
    s += String(hashString(`${seed}:digit:${i}`) % 10);
  }
  const chars = s.split("");
  const first = parseInt(chars[0] || "0", 10);
  if (first < 2) chars[0] = String(2 + (hashString(seed) % 7));
  return chars.join("").slice(0, n);
}

function businessNameForIndex(rng: () => number, city: string, niche: string): string {
  const roll = rng();
  const nicheWord = niche.split(/\s+/)[0] || "Local";
  if (roll < 0.22) return `${city} ${pick(rng, NAME_SUFFIXES)}`;
  if (roll < 0.38)
    return `${pick(rng, NAME_PREFIXES)} ${nicheWord.charAt(0).toUpperCase() + nicheWord.slice(1)} Pros`;
  if (roll < 0.55) return `${pick(rng, NAME_PREFIXES)} ${pick(rng, NAME_SUFFIXES)}`;
  if (roll < 0.72)
    return `${pick(rng, NAME_PREFIXES)} ${city} ${pick(rng, ["Care", "Clinic", "Co", "Studio"])}`;
  return `${pick(rng, NAME_PREFIXES)} ${pick(rng, NAME_SUFFIXES)}`;
}

export function generateMockRawLeads(input: SearchInput): RawLeadResult[] {
  const normalized: SearchInput = {
    niche: input.niche.trim(),
    city: input.city.trim(),
    state: input.state.trim().toUpperCase(),
    count: Math.min(100, Math.max(1, Math.round(input.count))),
  };

  const out: RawLeadResult[] = [];
  for (let i = 0; i < normalized.count; i++) {
    const rng = createRng(
      `${normalized.niche}|${normalized.city}|${normalized.state}`,
      i
    );
    const id = `${slugify(normalized.city)}-${i}-${slugify(normalized.niche).slice(0, 6)}`;
    const businessName = businessNameForIndex(rng, normalized.city, normalized.niche);
    const website = `https://www.${slugify(businessName || "business")}${rng() > 0.5 ? ".com" : ".co"}`;
    const phone = formatUsPhone(digitsFromSeed(id, 10));
    const hasEmail = rng() > 0.42;
    const email = hasEmail
      ? `hello@${slugify(businessName)}.${rng() > 0.65 ? "com" : "net"}`
      : null;
    const rating = Math.round((2.8 + rng() * (5.0 - 2.8)) * 10) / 10;
    const reviewCount = 3 + Math.floor(rng() * 448);

    out.push({
      externalId: id,
      businessName,
      address: `${normalized.city}, ${normalized.state}`,
      category: normalized.niche.split(/\s+/)[0] || "Local business",
      website,
      phone,
      email,
      rating,
      reviewCount,
      niche: normalized.niche,
      city: normalized.city,
      state: normalized.state,
    });
  }
  return out;
}
