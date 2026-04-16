import { getOutreachProviderEnv } from "@/lib/config/env";
import type { OutreachProvider } from "@/lib/providers/outreach/provider";
import { MockOutreachProvider } from "@/lib/providers/outreach/mock-outreach-provider";
import { OpenAIOutreachProvider } from "@/lib/providers/outreach/openai-outreach-provider";

export function getOutreachProvider(): OutreachProvider {
  if (getOutreachProviderEnv() === "openai") {
    return new OpenAIOutreachProvider();
  }
  return new MockOutreachProvider();
}
