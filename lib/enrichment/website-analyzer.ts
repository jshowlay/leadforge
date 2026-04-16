import type { WebsiteEnrichmentResult } from "@/types/enrichment";

const BOOKING_RE =
  /\b(book\s*online|schedule\s*(an?\s*)?appointment|request\s*appointment|book\s*now|reserve|calendly|setmore|acuity|jane\.app)\b/i;
const CTA_RE =
    /\b(call\s*today|contact\s*us|get\s*a\s*quote|free\s*consultation|request\s*info|talk\s*to\s*an?\s*expert)\b/i;
const CONTACT_PATH_RE = /\/(contact|contact-us|get-in-touch|locations?)(\/|$)/i;

function extractTitle(html: string): string | null {
  const m = html.match(/<title[^>]*>([^<]{1,300})<\/title>/i);
  return m?.[1]?.replace(/\s+/g, " ").trim() || null;
}

function extractMetaDescription(html: string): string | null {
  const m = html.match(
    /<meta[^>]+name=["']description["'][^>]*content=["']([^"']{1,500})["'][^>]*>/i
  );
  if (m?.[1]) return m[1].trim();
  const m2 = html.match(
    /<meta[^>]+content=["']([^"']{1,500})["'][^>]*name=["']description["'][^>]*>/i
  );
  return m2?.[1]?.trim() || null;
}

function htmlHasFormTag(html: string): boolean {
  return /<form[\s>]/i.test(html);
}

export async function analyzeWebsite(url: string): Promise<WebsiteEnrichmentResult> {
  const empty: WebsiteEnrichmentResult = {
    ok: false,
    title: null,
    metaDescription: null,
    hasBookingIntent: false,
    hasClearCta: false,
    hasContactPageHint: false,
    hasForm: false,
    hasSeoBasics: false,
    error: "no_website",
  };

  const target = url.trim();
  if (!target || !/^https?:\/\//i.test(target)) {
    return { ...empty, error: "invalid_url" };
  }

  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(target, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "LeadForgeBot/1.0 (+https://leadforge.local)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(t);
    if (!res.ok) {
      return { ...empty, error: `http_${res.status}` };
    }
    const ct = res.headers.get("content-type") ?? "";
    if (!ct.includes("text/html") && !ct.includes("application/xhtml")) {
      return { ...empty, error: "non_html" };
    }
    const html = (await res.text()).slice(0, 500_000);
    const title = extractTitle(html);
    const metaDescription = extractMetaDescription(html);
    const hasBookingIntent = BOOKING_RE.test(html);
    const hasClearCta = CTA_RE.test(html);
    const hasContactPageHint = CONTACT_PATH_RE.test(new URL(target).pathname);
    const hasForm = htmlHasFormTag(html);
    const hasSeoBasics =
      !!title && title.length >= 10 && title.length <= 70 && !!metaDescription && metaDescription.length >= 40;

    return {
      ok: true,
      title,
      metaDescription,
      hasBookingIntent,
      hasClearCta,
      hasContactPageHint,
      hasForm,
      hasSeoBasics,
    };
  } catch (e) {
    clearTimeout(t);
    return {
      ...empty,
      error: e instanceof Error ? e.name : "fetch_failed",
    };
  }
}
