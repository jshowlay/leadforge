import type { SearchInput } from "@/types/lead";
import type { RawLeadResult } from "@/types/providers";

export interface LeadProvider {
  readonly name: string;
  searchLeads(input: SearchInput): Promise<RawLeadResult[]>;
}
