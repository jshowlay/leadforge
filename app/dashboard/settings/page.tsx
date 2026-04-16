import { DashboardHeader } from "@/components/dashboard-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
  return (
    <>
      <DashboardHeader
        title="Settings"
        subtitle="Lightweight preferences—no backend wiring in this MVP."
      />
      <main className="flex-1 space-y-6 p-4 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="rounded-2xl border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Display name</Label>
                <Input id="name" placeholder="Alex Rivera" disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Work email</Label>
                <Input id="email" type="email" placeholder="you@agency.com" disabled />
              </div>
              <p className="text-xs text-muted-foreground">
                Authentication arrives later—this is a layout placeholder for a future account
                system.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Plan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-4 py-3">
                <div>
                  <p className="font-medium">Growth</p>
                  <p className="text-xs text-muted-foreground">Mock billing not enabled</p>
                </div>
                <span className="text-sm font-semibold">$79/mo</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Stripe or Paddle hooks in here when you are ready to monetize.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Export preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>Default CSV includes core firmographics plus score and service recommendation.</p>
              <Separator />
              <p className="text-xs">
                Future: column picker, CRM destinations, and scheduled exports.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Niche defaults</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="default-niche">Default niche</Label>
                <Input id="default-niche" placeholder="Home services" disabled />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="default-city">Default city</Label>
                  <Input id="default-city" placeholder="Denver" disabled />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="default-state">Default state</Label>
                  <Input id="default-state" placeholder="CO" disabled />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
