"use client";

import { useState } from "react";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function ProfilePage() {
  const { user, currentRole, setCurrentRole, isLoading, logout } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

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
      activePath="/profile"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="User Profile & Roles"
          description="View your active user credentials and assigned system roles."
        />

        <Card className="max-w-xl p-6 space-y-4">
          <div>
            <span className="text-xs text-muted block">Full Name</span>
            <p className="text-base font-bold text-primary">{user.name}</p>
          </div>
          <div>
            <span className="text-xs text-muted block">Email / Contact</span>
            <p className="text-sm font-medium text-primary">{user.email || user.phone || "N/A"}</p>
          </div>
          <div>
            <span className="text-xs text-muted block">Assigned Roles</span>
            <div className="flex flex-wrap gap-2 mt-1">
              {user.roles?.map((r) => (
                <span key={r} className="px-2.5 py-1 bg-forest-sage text-forest text-xs font-semibold rounded-lg">
                  {r}
                </span>
              ))}
            </div>
          </div>
          <div className="pt-4 border-t border-border">
            <Button variant="danger" size="sm" onClick={() => logout().then(() => router.push("/login"))}>
              Sign Out of Nexora
            </Button>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
