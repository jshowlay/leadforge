import type { SearchInput } from "@/types/lead";

/** Example markets for future “quick pick” UX or onboarding tours. */
export const SEARCH_PRESETS: SearchInput[] = [
  { niche: "Dental practices", city: "Austin", state: "TX", count: 10 },
  { niche: "Med spas", city: "Miami", state: "FL", count: 12 },
  { niche: "Home services", city: "Denver", state: "CO", count: 15 },
];
