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

interface Assignment {
  id: string;
  status: string;
  parcel: { trackingId?: string; platform: string; productName?: string };
}

export default function DeliveryTasksAgentPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && (!user || !user.roles?.includes("DELIVERY_AGENT"))) {
      if (!user) router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user]);

  const fetchTasks = async () => {
    try {
      setDataLoading(true);
      const res = await apiFetch<Assignment[] | { data: Assignment[] }>("/delivery-assignments");
      setAssignments(Array.isArray(res) ? res : (res as any).data || []);
    } catch (err) {
      console.error("Failed to fetch delivery tasks", err);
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

  const columns: Column<Assignment>[] = [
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
          <span className="text-xs text-muted block">{item.parcel?.productName || "General Package"}</span>
        </div>
      ),
    },
    {
      header: "Status",
      accessor: (item) => <Badge variant={item.status === "COMPLETED" ? "success" : "info"}>{item.status}</Badge>,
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
      activePath="/delivery-tasks"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="Delivery Tasks & Route Manifest"
          description="View active delivery manifest and route milestones."
        />

        <Table
          data={assignments}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage="No delivery tasks found."
          isLoading={dataLoading}
        />
      </div>
    </AppLayout>
  );
}
