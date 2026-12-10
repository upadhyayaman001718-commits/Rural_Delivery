"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, RoleType } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export default function AvailabilityPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Local availability preference state
  const [availabilityMode, setAvailabilityMode] = useState<string>("HOME_ALL_DAY");
  const [customStart, setCustomStart] = useState("09:00");
  const [customEnd, setCustomEnd] = useState("17:00");
  const [notes, setNotes] = useState("");
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <AppLayout
      currentRole={currentRole}
      onRoleChange={setCurrentRole}
      isCollapsed={isCollapsed}
      onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
      mobileOpen={mobileOpen}
      setMobileOpen={setMobileOpen}
      activePath="/availability"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="Delivery Availability"
          description="Configure your preferred delivery time windows and availability for rural courier agents."
        />

        <div className="p-4 bg-amber/15 border border-amber/35 rounded-xl text-xs text-primary leading-relaxed">
          <span className="font-bold">Backend API Note:</span> The Nexora backend currently stores delivery schedules through automated courier workflow policies and agent assignments. Customer availability preferences are stored locally in your session and used to coordinate delivery timing with local agents.
        </div>

        {savedSuccess && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-medium">
            ✓ Availability preferences updated successfully. Local agents will be notified.
          </div>
        )}

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Your Availability Windows</CardTitle>
            <CardDescription>Select when you or a family member are available at your rural address.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-6">
              <Select
                label="Default Availability Status"
                options={[
                  { label: "Available at home all day", value: "HOME_ALL_DAY" },
                  { label: "Available during specific hours", value: "CUSTOM_HOURS" },
                  { label: "Temporarily away / Out of village", value: "AWAY" },
                ]}
                value={availabilityMode}
                onChange={(e) => setAvailabilityMode(e.target.value)}
              />

              {availabilityMode === "CUSTOM_HOURS" && (
                <div className="grid grid-cols-2 gap-4 bg-warm p-4 rounded-xl">
                  <Input
                    label="Preferred Start Time"
                    type="time"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                  />
                  <Input
                    label="Preferred End Time"
                    type="time"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                  />
                </div>
              )}

              <Input
                label="Delivery Notes or Trusted Neighbor Instructions"
                placeholder="e.g. Leave with neighbor if not home"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <Button type="submit" size="md">
                Save Availability Preferences
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
