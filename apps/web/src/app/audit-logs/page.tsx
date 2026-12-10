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

interface AuditLogItem {
  id: string;
  actionType: string;
  reason?: string;
  timestamp: string;
  actor: { name: string; email?: string };
  parcel?: { trackingId?: string; currentStatus: string };
  courierProvider?: { name: string };
}

export default function AuditLogsPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && (!user || !user.roles?.includes("ADMIN"))) {
      if (!user) router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchLogs();
    }
  }, [user]);

  const fetchLogs = async () => {
    try {
      setDataLoading(true);
      const res = await apiFetch<{ logs: AuditLogItem[] } | AuditLogItem[]>("/audit-logs");
      const list = Array.isArray(res) ? res : (res as any).logs || [];
      setLogs(list);
    } catch (err) {
      console.error("Failed to fetch audit logs", err);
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

  const columns: Column<AuditLogItem>[] = [
    {
      header: "Action Type",
      accessor: (item) => <span className="font-semibold text-forest">{item.actionType}</span>,
    },
    {
      header: "Actor",
      accessor: (item) => (
        <div>
          <span className="text-sm font-medium text-primary">{item.actor?.name || "System"}</span>
          <span className="text-xs text-muted block">{item.actor?.email}</span>
        </div>
      ),
    },
    {
      header: "Parcel / Courier",
      accessor: (item) => (
        <div>
          <span className="font-mono text-xs">{item.parcel?.trackingId || "General"}</span>
          <span className="text-xs text-muted block">{item.courierProvider?.name}</span>
        </div>
      ),
    },
    {
      header: "Reason / Details",
      accessor: (item) => item.reason || "No reason recorded",
    },
    {
      header: "Timestamp",
      accessor: (item) => new Date(item.timestamp).toLocaleString(),
      className: "text-muted text-xs",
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
      activePath="/audit-logs"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="Operations Audit Logs"
          description="System-wide audit trail for parcels, assignments, collection point reassignments, and administrative actions."
        />

        <Table
          data={logs}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage="No audit logs recorded."
          isLoading={dataLoading}
        />
      </div>
    </AppLayout>
  );
}
