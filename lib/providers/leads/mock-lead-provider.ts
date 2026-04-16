import type { SearchInput } from "@/types/lead";
import { generateMockRawLeads } from "@/lib/providers/leads/mock-data";
import type { LeadProvider } from "@/lib/providers/leads/provider";

export class MockLeadProvider implements LeadProvider {
  readonly name = "mock";

  async searchLeads(input: SearchInput) {
    return generateMockRawLeads(input);
  }
}
