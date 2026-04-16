import type { EmailFinderResult, EmailConfidence } from "@/types/enrichment";
import { cleanWebsiteUrl } from "@/lib/providers/leads/normalize-real";

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const JUNK = new Set([
  "example.com",
  "sentry.io",
  "wixpress.com",
  "schema.org",
  "google.com",
  "gmail.com",
  "yahoo.com",
  "outlook.com",
]);

function scoreConfidence(foundVia: "mailto" | "body" | "contact", count: number): EmailConfidence {
  if (foundVia === "mailto") return "high";
  if (foundVia === "contact") return count > 1 ? "high" : "medium";
  return count > 2 ? "medium" : "low";
}

function pickBest(emails: string[]): string | null {
  const cleaned = emails
    .map((e) => e.trim().toLowerCase())
    .filter((e) => {
      const domain = e.split("@")[1] ?? "";
      if (!domain) return false;
      if (JUNK.has(domain)) return false;
      if (e.startsWith("noreply") || e.startsWith("no-reply")) return false;
      return true;
    });
  if (!cleaned.length) return null;
  const preferred = cleaned.find((e) => /^(hello|info|contact|office|team|support)@/.test(e));
  return preferred ?? cleaned[0]!;
}

async function fetchHtml(url: string, signal: AbortSignal): Promise<string | null> {
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal,
      headers: {
        "User-Agent": "LeadForgeBot/1.0",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (!res.ok) return null;
    return (await res.text()).slice(0, 400_000);
  } catch {
    return null;
  }
}

function extractMailtos(html: string): string[] {
  const out: string[] = [];
  const re = /mailto:([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    out.push(m[1]!);
  }
  return out;
}

function extractRegexEmails(html: string): string[] {
  const set = new Set<string>();
  let m: RegExpExecArray | null;
  const re = new RegExp(EMAIL_RE.source, "gi");
  while ((m = re.exec(html))) {
    set.add(m[0]!);
  }
  return Array.from(set);
}

function contactUrlCandidates(base: string): string[] {
  try {
    const u = new URL(base);
    const origin = u.origin;
    return [
      `${origin}/contact`,
      `${origin}/contact-us`,
      `${origin}/contactus`,
      `${origin}/get-in-touch`,
    ];
  } catch {
    return [];
  }
}

/**
 * Best-effort public email discovery from a business website.
 */
export async function findPublicEmail(input: {
  website: string;
  existingEmail?: string | null;
}): Promise<EmailFinderResult> {
  if (input.existingEmail?.trim()) {
    return { email: input.existingEmail.trim(), confidence: "high" };
  }

  const site = cleanWebsiteUrl(input.website);
  if (!site || !/^https?:\/\//i.test(site)) {
    return { email: null, confidence: null };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);

  const main = await fetchHtml(site, controller.signal);
  clearTimeout(timer);
  if (!main) return { email: null, confidence: null };

  const mailtos = extractMailtos(main);
  if (mailtos.length) {
    const email = pickBest(mailtos);
    return { email, confidence: email ? scoreConfidence("mailto", mailtos.length) : null };
  }

  const bodyHits = extractRegexEmails(main);
  const fromBody = pickBest(bodyHits);
  if (fromBody) {
    return { email: fromBody, confidence: scoreConfidence("body", bodyHits.length) };
  }

  for (const c of contactUrlCandidates(site)) {
    const cAbort = new AbortController();
    const t = setTimeout(() => cAbort.abort(), 6000);
    const html = await fetchHtml(c, cAbort.signal);
    clearTimeout(t);
    if (!html) continue;
    const mt = extractMailtos(html);
    if (mt.length) {
      const email = pickBest(mt);
      return { email, confidence: email ? scoreConfidence("contact", mt.length) : null };
    }
    const hits = extractRegexEmails(html);
    const email = pickBest(hits);
    if (email) return { email, confidence: scoreConfidence("contact", hits.length) };
  }

  return { email: null, confidence: null };
}
