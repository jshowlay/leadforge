import type { OutreachProvider } from "@/lib/providers/outreach/provider";
import type { OutreachDraft, OutreachInput } from "@/lib/providers/outreach/types";
import {
  buildOutreachSystemPrompt,
  buildOutreachUserPayload,
} from "@/lib/providers/outreach/prompt-builder";

type OpenAIChatResponse = {
  choices?: { message?: { content?: string | null } }[];
};

export class OpenAIOutreachProvider implements OutreachProvider {
  readonly name = "openai";

  async generate(input: OutreachInput): Promise<OutreachDraft> {
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.55,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildOutreachSystemPrompt(input.tone) },
          {
            role: "user",
            content: buildOutreachUserPayload(input),
          },
        ],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`OpenAI error ${res.status}: ${text.slice(0, 500)}`);
    }

    const data = (await res.json()) as OpenAIChatResponse;
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) throw new Error("OpenAI returned an empty message");

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error("OpenAI returned non-JSON content");
    }

    if (typeof parsed !== "object" || parsed === null) {
      throw new Error("OpenAI JSON invalid");
    }

    const obj = parsed as Record<string, unknown>;
    const email = String(obj.email ?? "");
    const followUp = String(obj.followUp ?? obj.follow_up ?? "");
    const call = String(obj.call ?? "");
    const sms = String(obj.sms ?? "");
    if (!email || !call || !sms) {
      throw new Error("OpenAI JSON missing email/call/sms keys");
    }

    return { email, followUp: followUp || email, call, sms };
  }
}
