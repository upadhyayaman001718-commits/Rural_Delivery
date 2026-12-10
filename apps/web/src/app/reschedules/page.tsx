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

interface RescheduleRequestItem {
  id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reason?: string;
  rejectionReason?: string;
  createdAt: string;
  parcel: { trackingId?: string; platform: string; productName?: string };
  requester: { name: string; phone?: string };
  requestedSlot?: { date: string; template: { slotName: string; startTime: string; endTime: string } };
}

export default function ReschedulesAdminPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [requests, setRequests] = useState<RescheduleRequestItem[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && (!user || (!user.roles?.includes("ADMIN") && !user.roles?.includes("DELIVERY_AGENT")))) {
      if (!user) router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchRequests();
    }
  }, [user]);

  const fetchRequests = async () => {
    try {
      setDataLoading(true);
      const res = await apiFetch<RescheduleRequestItem[] | { data: RescheduleRequestItem[] }>("/reschedule-requests");
      const list = Array.isArray(res) ? res : (res as any).data || [];
      setRequests(list);
    } catch (err) {
      console.error("Failed to fetch reschedule requests", err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleReview = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      await apiFetch(`/reschedule-requests/${id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      fetchRequests();
    } catch (err: any) {
      alert(err.message || "Failed to review reschedule request");
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  const columns: Column<RescheduleRequestItem>[] = [
    {
      header: "Customer & Parcel",
      accessor: (item) => (
        <div>
          <span className="font-semibold text-primary">{item.requester?.name || "Customer"}</span>
          <span className="text-xs text-muted block font-mono">{item.parcel?.trackingId || item.parcel?.platform}</span>
        </div>
      ),
    },
    {
      header: "Customer Reason",
      accessor: (item) => item.reason || "No reason given",
    },
    {
      header: "Status",
      accessor: (item) => (
        <Badge
          variant={
            item.status === "APPROVED"
              ? "success"
              : item.status === "REJECTED"
              ? "danger"
              : "warning"
          }
        >
          {item.status}
        </Badge>
      ),
    },
    {
      header: "Actions",
      accessor: (item) => (
        <div className="flex items-center gap-2">
          {item.status === "PENDING" && (
            <>
              <Button size="sm" onClick={() => handleReview(item.id, "APPROVED")}>
                Approve
              </Button>
              <Button size="sm" variant="danger" onClick={() => handleReview(item.id, "REJECTED")}>
                Reject
              </Button>
            </>
          )}
          {item.status !== "PENDING" && (
            <span className="text-xs font-semibold text-muted">Reviewed</span>
          )}
        </div>
      ),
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
      activePath="/reschedules"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="Reschedule Requests Review"
          description="Review and approve or reject customer delivery time rescheduling requests."
        />

        <Table
          data={requests}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage="No reschedule requests found."
          isLoading={dataLoading}
        />
      </div>
    </AppLayout>
  );
}
