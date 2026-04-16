export type NicheKind = "dentist" | "med_spa" | "roofer" | "general";

export function detectNicheKind(niche: string): NicheKind {
  const n = niche.toLowerCase();
  if (/\b(dent|dental|orthodont|endodont|periodont)\b/.test(n)) return "dentist";
  if (/\b(med\s*spa|medspa|aesthetic|injectable|botox|dermatolog)\b/.test(n)) return "med_spa";
  if (/\b(roof|roofing|gutter|siding)\b/.test(n)) return "roofer";
  return "general";
}

/** Adjust “weak review volume” threshold by vertical — lower = stricter. */
export function weakReviewThreshold(kind: NicheKind): number {
  if (kind === "dentist") return 55;
  if (kind === "med_spa") return 45;
  if (kind === "roofer") return 35;
  return 38;
}

/** Multipliers applied to contributor magnitudes (not final clamp). */
export function nicheContributorTuning(kind: NicheKind): {
  reviewWeight: number;
  trustWeight: number;
  brandingWeight: number;
} {
  if (kind === "dentist") return { reviewWeight: 1.25, trustWeight: 1.05, brandingWeight: 1.0 };
  if (kind === "med_spa") return { reviewWeight: 1.05, trustWeight: 1.0, brandingWeight: 1.2 };
  if (kind === "roofer") return { reviewWeight: 1.0, trustWeight: 1.35, brandingWeight: 1.0 };
  return { reviewWeight: 1, trustWeight: 1, brandingWeight: 1 };
}
