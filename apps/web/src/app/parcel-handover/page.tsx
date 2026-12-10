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

interface CollectionRequest {
  id: string;
  status: string;
  parcel: { trackingId?: string; platform: string; productName?: string };
}

export default function ParcelHandoverPartnerPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && (!user || !user.roles?.includes("COLLECTION_PARTNER"))) {
      if (!user) router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchHandovers();
    }
  }, [user]);

  const fetchHandovers = async () => {
    try {
      setDataLoading(true);
      const res = await apiFetch<CollectionRequest[] | { data: CollectionRequest[] }>("/collection-points/requests");
      setRequests(Array.isArray(res) ? res : (res as any).data || []);
    } catch (err) {
      console.error("Failed to fetch handovers", err);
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

  const columns: Column<CollectionRequest>[] = [
    {
      header: "Tracking ID",
      accessor: (item) => (
        <span className="font-mono text-xs font-semibold text-forest bg-forest-sage px-2 py-1 rounded">
          {item.parcel?.trackingId || "N/A"}
        </span>
      ),
    },
    {
      header: "Platform / Product",
      accessor: (item) => (
        <div>
          <span className="font-semibold text-primary">{item.parcel?.platform}</span>
          <span className="text-xs text-muted block">{item.parcel?.productName || "Package"}</span>
        </div>
      ),
    },
    {
      header: "Handover Status",
      accessor: (item) => <Badge variant={item.status === "COLLECTED" ? "success" : "info"}>{item.status}</Badge>,
    },
  ];

  return (
    <AppLayout
      currentRole={currentRole}
      onRoleChange={setCurrentRole}
      isCollapsed={isCollapsed}
      onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
      mobileOpen={mobileOpen}
      setMobileOpen={setMobileOpen}
      activePath="/parcel-handover"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="Parcel Handover & Verification"
          description="Verify customer collection codes and record final parcel handovers at your hub."
        />

        <Table
          data={requests}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage="No parcel handovers found."
          isLoading={dataLoading}
        />
      </div>
    </AppLayout>
  );
}
