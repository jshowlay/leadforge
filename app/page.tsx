import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Compass,
  Mail,
  MapPin,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ExampleLeadCard } from "@/components/example-lead-card";
import { FeatureCard } from "@/components/feature-card";
import { PricingCard } from "@/components/pricing-card";

const features = [
  {
    title: "Local lead discovery",
    description:
      "Surface nearby operators that match your niche so you spend time on conversations, not tab hoarding.",
    icon: MapPin,
  },
  {
    title: "AI lead scoring",
    description:
      "A clear score with plain-English reasoning—built to feel like a thoughtful analyst, not a random number.",
    icon: BarChart3,
  },
  {
    title: "Outreach generation",
    description:
      "Draft email, call, and SMS openers you can edit fast—consistent tone, ready for your personal touch.",
    icon: Mail,
  },
  {
    title: "Priority ranking",
    description:
      "High, medium, and low bands help you sequence the day: winnable first, nurture second, deprioritize the rest.",
    icon: Target,
  },
  {
    title: "Export-ready results",
    description:
      "CSV export for spreadsheets and handoffs—structured for the moment you outgrow side-of-desk workflows.",
    icon: Zap,
  },
  {
    title: "Niche targeting",
    description:
      "Tight vertical inputs so your list reads like a market map, not a generic directory dump.",
    icon: Compass,
  },
] as const;

const faqs = [
  {
    q: "Is LeadForge a real data provider?",
    a: "This MVP ships with believable mock generation so you can validate UX, positioning, and workflow. Swap the server action for your enrichment pipeline when you are ready.",
  },
  {
    q: "Do I need a credit card to try it?",
    a: "No billing is wired up yet. The product flow is intentionally lightweight so teams can rehearse the motion end-to-end.",
  },
  {
    q: "Can agencies white-label this?",
    a: "Not in v1—but the UI is modular, and the dashboard is isolated from the marketing site to make future white-labeling straightforward.",
  },
  {
    q: "Where do saved leads live?",
    a: "In your browser via localStorage for now. That is perfect for demos; production should move this to a database with accounts.",
  },
] as const;

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="text-sm font-semibold tracking-tight">
            LeadForge
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a className="hover:text-foreground" href="#product">
              Product
            </a>
            <a className="hover:text-foreground" href="#how">
              How It Works
            </a>
            <a className="hover:text-foreground" href="#pricing">
              Pricing
            </a>
            <a className="hover:text-foreground" href="#faq">
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild className="hidden sm:inline-flex">
              <Link href="/dashboard">Login</Link>
            </Button>
            <Button asChild className="shadow-sm">
              <Link href="/dashboard">Start Free</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Built for agencies, freelancers, and service operators
              </div>
              <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
                Find local businesses that need your service before your competitors do
              </h1>
              <p className="mt-4 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
                LeadForge uses AI to discover local prospects, score their sales opportunity, and
                generate personalized outreach in seconds.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button asChild size="lg" className="gap-2 shadow-sm">
                  <Link href="/dashboard">
                    Start Free <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="#how">See how it works</Link>
                </Button>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                No authentication in this MVP—everything routes to the dashboard experience.
              </p>
            </div>

            <Card className="rounded-3xl border-border/80 shadow-md transition-transform hover:-translate-y-0.5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">Product preview</p>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Mock data
                  </span>
                </div>
                <Separator className="my-4" />
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-3 py-2">
                    <span className="text-muted-foreground">Niche</span>
                    <span className="font-medium">Dental practices</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-3 py-2">
                    <span className="text-muted-foreground">Location</span>
                    <span className="font-medium">Austin, TX</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-3 py-2">
                    <span className="text-muted-foreground">Leads</span>
                    <span className="font-medium">10 generated</span>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl border bg-background p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">Summit Austin Care</p>
                      <p className="text-xs text-muted-foreground">Local SEO · Score 86</p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">
                      High
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    Draft outreach is ready—email, call, and SMS openers tailored to the niche you
                    are pursuing.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="border-y bg-muted/30">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-10 text-center sm:flex-row sm:text-left sm:px-6">
            <p className="text-sm font-medium text-muted-foreground">
              Used by agencies, freelancers, and growth teams who sell to local businesses
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <span>Northline Studio</span>
              <span>Riverstone Media</span>
              <span>Harbor Growth</span>
              <span>TrueNorth Ops</span>
            </div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-muted-foreground">How it works</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              From search to outreach in three calm steps
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              The dashboard is designed to feel immediately useful—no maze, no empty states that
              punish first-time visitors.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Search a niche and location",
                body: "Tell LeadForge what you sell and where you want to win—then generate a tight prospect list.",
              },
              {
                step: "02",
                title: "Score high-opportunity leads",
                body: "Each lead gets a score, priority band, and a candid reason—so you know why it matters.",
              },
              {
                step: "03",
                title: "Launch outreach with AI",
                body: "Move straight into drafts you can edit, save, and copy—email, call, and SMS included.",
              },
            ].map((s) => (
              <Card key={s.step} className="rounded-2xl border-border/80 shadow-sm">
                <CardContent className="p-6">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {s.step}
                  </p>
                  <p className="mt-3 text-lg font-semibold">{s.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="product" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-muted-foreground">Product</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              Everything you need to brief a busy founder
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              LeadForge is opinionated about clarity: fewer columns that matter, more context that
              earns the meeting.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <FeatureCard key={f.title} title={f.title} description={f.description} icon={f.icon} />
            ))}
          </div>
        </section>

        <section className="border-y bg-muted/20 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold text-muted-foreground">Preview</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                What a prioritized list feels like
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Three example cards—stacked on mobile, clean on desktop.
              </p>
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              <ExampleLeadCard
                name="BrightPath Med Spa"
                score={88}
                priority="High"
                service="Conversion optimization"
                blurb="Strong demand signals with uneven digital trust builders—ideal for a tighter funnel and proof-led landing pages."
              />
              <ExampleLeadCard
                name="Oakview Roofing Co"
                score={71}
                priority="Medium"
                service="Local SEO"
                blurb="Healthy review volume but limited topical authority—room to own high-intent “near me” queries in surrounding towns."
              />
              <ExampleLeadCard
                name="Summit Legal Group"
                score={54}
                priority="Low"
                service="Website redesign"
                blurb="Established brand with conservative digital motion—best if your offer is focused and easy to pilot in a small scope."
              />
            </div>
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-muted-foreground">Pricing</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Simple tiers that scale with you</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Pricing is illustrative for the MVP—wire payments when you are ready to sell.
            </p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            <PricingCard
              name="Starter"
              price="$29"
              description="For solo operators validating a vertical."
              features={[
                "200 lead generations / month",
                "CSV export",
                "Saved leads (local)",
                "Email support",
              ]}
            />
            <PricingCard
              name="Growth"
              price="$79"
              description="For small teams running weekly outbound sprints."
              highlighted
              features={[
                "1,000 lead generations / month",
                "Outreach workspace",
                "Priority scoring presets",
                "Shared saved lists (soon)",
              ]}
            />
            <PricingCard
              name="Pro"
              price="$149"
              description="For agencies managing multiple niches and markets."
              features={[
                "5,000 lead generations / month",
                "Bulk exports",
                "Dedicated success manager (soon)",
                "Custom scoring rules (soon)",
              ]}
            />
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-muted-foreground">FAQ</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Answers you should not have to hunt for</h2>
          </div>
          <div className="mx-auto mt-10 max-w-3xl space-y-4">
            {faqs.map((item) => (
              <Card key={item.q} className="rounded-2xl border-border/80">
                <CardContent className="p-5">
                  <p className="font-semibold">{item.q}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="border-t bg-muted/30 py-16">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Ready to rehearse the workflow?</h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                Jump into the dashboard, generate a list, save a lead, and copy outreach—end to end
                in minutes.
              </p>
            </div>
            <Button asChild size="lg" className="gap-2 shadow-sm">
              <Link href="/dashboard">
                Open the dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t py-10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:px-6">
          <div>
            <p className="text-sm font-semibold">LeadForge</p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">
              AI-assisted prospecting for teams who sell to local businesses. Mock-friendly today,
              production-ready architecture tomorrow.
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link className="hover:text-foreground" href="/dashboard">
              Dashboard
            </Link>
            <a className="hover:text-foreground" href="#pricing">
              Pricing
            </a>
            <a className="hover:text-foreground" href="#faq">
              FAQ
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
