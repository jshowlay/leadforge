"use client";

import { Copy, Eye, Bookmark } from "lucide-react";
import { toast } from "sonner";

import type { Lead } from "@/types/lead";
import { toOutreachBundle } from "@/lib/outreach";
import { Button } from "@/components/ui/button";

type LeadRowActionsProps = {
  lead: Lead;
  onView: (lead: Lead) => void;
  onSave: (lead: Lead) => void;
  saved: boolean;
};

export function LeadRowActions({
  lead,
  onView,
  onSave,
  saved,
}: LeadRowActionsProps) {
  async function copyOutreach() {
    const bundle = toOutreachBundle(lead);
    const text = `EMAIL\n\n${bundle.email}\n\n---\n\nCALL\n\n${bundle.call}\n\n---\n\nSMS\n\n${bundle.sms}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied outreach pack");
    } catch {
      toast.error("Clipboard unavailable");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" className="gap-1" onClick={() => onView(lead)}>
        <Eye className="h-4 w-4" />
        View
      </Button>
      <Button
        variant="secondary"
        size="sm"
        className="gap-1"
        onClick={() => onSave(lead)}
        disabled={saved}
      >
        <Bookmark className="h-4 w-4" />
        {saved ? "Saved" : "Save"}
      </Button>
      <Button variant="ghost" size="sm" className="gap-1" onClick={copyOutreach}>
        <Copy className="h-4 w-4" />
        Copy
      </Button>
    </div>
  );
}
