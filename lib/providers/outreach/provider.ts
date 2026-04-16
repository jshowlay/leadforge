import type { OutreachDraft, OutreachInput } from "@/lib/providers/outreach/types";

export interface OutreachProvider {
  readonly name: "mock" | "openai";
  generate(input: OutreachInput): Promise<OutreachDraft>;
}
