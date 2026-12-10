"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, RoleType } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Table, Column } from "@/components/ui/Table";
import { apiFetch } from "@/lib/api";

interface CollectionPoint {
  id: string;
  shopName: string;
  village: string;
  district: string;
  state: string;
  pincode: string;
  contactPhone: string;
  operatingHours: string;
  holdingCapacity: number;
}

export default function CollectionPointPartnerViewPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [points, setPoints] = useState<CollectionPoint[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && (!user || !user.roles?.includes("COLLECTION_PARTNER"))) {
      if (!user) router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchPoints();
    }
  }, [user]);

  const fetchPoints = async () => {
    try {
      setDataLoading(true);
      const res = await apiFetch<CollectionPoint[] | { data: CollectionPoint[] }>("/collection-points");
      setPoints(Array.isArray(res) ? res : (res as any).data || []);
    } catch (err) {
      console.error("Failed to fetch collection points", err);
    } finally {
      setDataLoading(false);
    }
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
      activePath="/collection-point"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="My Collection Point"
          description="View details of your assigned collection hub and operating hours."
        />

        {dataLoading ? (
          <div className="h-40 bg-white rounded-xl animate-pulse border border-border" />
        ) : points.length === 0 ? (
          <Card className="p-8 text-center bg-white">
            <p className="text-sm text-muted">No collection point assigned to your partner account yet.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {points.map((pt) => (
              <Card key={pt.id} className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="forest">Active Hub</Badge>
                  <span className="text-xs font-mono text-muted">Capacity: {pt.holdingCapacity}</span>
                </div>
                <h3 className="text-lg font-bold text-primary">{pt.shopName}</h3>
                <p className="text-sm text-muted mt-1">
                  {pt.village}, {pt.district}, {pt.state} - {pt.pincode}
                </p>
                <div className="mt-4 pt-4 border-t border-border space-y-2 text-xs">
                  <p className="text-primary font-medium">Operating Hours: {pt.operatingHours}</p>
                  <p className="text-primary font-medium">Contact Phone: {pt.contactPhone}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
