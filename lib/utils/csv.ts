import type { Lead } from "@/types/lead";

function escapeCsv(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const s = String(value);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const HEADERS = [
  "businessName",
  "address",
  "category",
  "website",
  "phone",
  "email",
  "emailConfidence",
  "rating",
  "reviewCount",
  "score",
  "priority",
  "status",
  "source",
  "serviceToPitch",
  "city",
  "state",
  "niche",
  "scoreReason",
  "outreachEmail",
  "followUpEmail",
  "callOpener",
  "smsOpener",
] as const;

export function leadsToCsv(leads: Lead[]): string {
  const rows = leads.map((l) =>
    HEADERS.map((h) => {
      if (h === "businessName") return escapeCsv(l.businessName);
      if (h === "address") return escapeCsv(l.address);
      if (h === "category") return escapeCsv(l.category);
      if (h === "website") return escapeCsv(l.website);
      if (h === "phone") return escapeCsv(l.phone);
      if (h === "email") return escapeCsv(l.email);
      if (h === "emailConfidence") return escapeCsv(l.emailConfidence);
      if (h === "rating") return escapeCsv(l.rating);
      if (h === "reviewCount") return escapeCsv(l.reviewCount);
      if (h === "score") return escapeCsv(l.score);
      if (h === "priority") return escapeCsv(l.priority);
      if (h === "status") return escapeCsv(l.status);
      if (h === "source") return escapeCsv(l.source);
      if (h === "serviceToPitch") return escapeCsv(l.serviceToPitch);
      if (h === "city") return escapeCsv(l.city);
      if (h === "state") return escapeCsv(l.state);
      if (h === "niche") return escapeCsv(l.niche);
      if (h === "scoreReason") return escapeCsv(l.scoreReason);
      if (h === "outreachEmail") return escapeCsv(l.outreachEmail);
      if (h === "followUpEmail") return escapeCsv(l.followUpEmail);
      if (h === "callOpener") return escapeCsv(l.callOpener);
      return escapeCsv(l.smsOpener);
    }).join(",")
  );
  return [HEADERS.join(","), ...rows].join("\n");
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
