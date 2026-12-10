
"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge, DeliveryStatus } from "@/components/shared/StatusBadge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { apiFetch } from "@/lib/api";

interface Parcel {
  id: string;
  trackingId?: string;
  externalOrderId?: string;
  platform: string;
  courierProvider: string;
  currentStatus: DeliveryStatus;
  productName?: string;
  user?: { id: string; name: string; phone?: string };
  address?: { village?: string; district?: string; pincode?: string };
  createdAt?: string;
}

interface Agent {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  isActive: boolean;
  vehicleType?: string | null;
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  availabilityStatus: "OFFLINE" | "ONLINE" | "BUSY";
}

interface Assignment {
  id: string;
  status: "ASSIGNED" | "ACCEPTED" | "COMPLETED" | "REJECTED" | "CANCELLED";
  parcel?: Parcel;
  agent?: { id: string; name: string; phone?: string };
  createdAt?: string;
}

interface RescheduleRequest {
  id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reason?: string | null;
  requester?: { id: string; name: string; phone?: string };
  parcel?: Parcel;
  originalSlot?: { template?: { name?: string } };
  requestedSlot?: { template?: { name?: string } };
  createdAt?: string;
}

interface AuditLog {
  id: string;
  actionType?: string;
  description?: string;
  createdAt?: string;
  actor?: { name?: string };
  parcel?: { trackingId?: string; currentStatus?: string };
}

interface DashboardData {
  parcels: Parcel[];
  agents: Agent[];
  assignments: Assignment[];
  requests: RescheduleRequest[];
  logs: AuditLog[];
  totalParcels: number;
  totalAgents: number;
  totalLogs: number;
}

const emptyData: DashboardData = {
  parcels: [],
  agents: [],
  assignments: [],
  requests: [],
  logs: [],
  totalParcels: 0,
  totalAgents: 0,
  totalLogs: 0,
};

export function AdminDashboard() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [data, setData] = useState<DashboardData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [parcelResult, agentResult, assignmentResult, requestResult, logResult] =
        await Promise.all([
          apiFetch<{
            parcels: Parcel[];
            pagination: { total: number };
          }>("/parcels", { params: { page: 1, limit: 100 } }),

          apiFetch<{
            agents: Agent[];
            pagination: { total: number };
          }>("/agents", { params: { page: 1, limit: 100 } }),

          apiFetch<Assignment[]>("/delivery-assignments"),

          apiFetch<RescheduleRequest[]>("/reschedule-requests", {
            params: { status: "PENDING" },
          }),

          apiFetch<{
            logs: AuditLog[];
            pagination: { total: number };
          }>("/audit-logs", { params: { page: 1, limit: 8 } }),
        ]);

      setData({
        parcels: parcelResult.parcels ?? [],
        agents: agentResult.agents ?? [],
        assignments: assignmentResult ?? [],
        requests: requestResult ?? [],
        logs: logResult.logs ?? [],
        totalParcels: parcelResult.pagination?.total ?? 0,
        totalAgents: agentResult.pagination?.total ?? 0,
        totalLogs: logResult.pagination?.total ?? 0,
      });
    } catch (err: any) {
      console.error("Admin dashboard fetch failed:", err);
      setError(err.message || "Unable to load the admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user && currentRole === "ADMIN") {
      fetchDashboard();
    }
  }, [user, currentRole, fetchDashboard]);

  const reviewRequest = async (
    requestId: string,
    status: "APPROVED" | "REJECTED"
  ) => {
    try {
      setReviewingId(requestId);

      await apiFetch(`/reschedule-requests/${requestId}/review`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      await fetchDashboard();
    } catch (err: any) {
      alert(err.message || "Failed to review request.");
    } finally {
      setReviewingId(null);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  const activeParcels = data.parcels.filter(
    (p) => !["DELIVERED", "CANCELLED", "RETURNED"].includes(p.currentStatus)
  ).length;

  const onlineAgents = data.agents.filter(
    (a) => a.availabilityStatus === "ONLINE"
  ).length;

  const activeAssignments = data.assignments.filter(
    (a) => ["ASSIGNED", "ACCEPTED"].includes(a.status)
  ).length;

  const completedAssignments = data.assignments.filter(
    (a) => a.status === "COMPLETED"
  ).length;

  return (
    <AppLayout
      currentRole={currentRole}
      onRoleChange={setCurrentRole}
      isCollapsed={isCollapsed}
      onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
      mobileOpen={mobileOpen}
      setMobileOpen={setMobileOpen}
      activePath="/"
    >
      <div className="space-y-8 animate-in fade-in duration-300">
        <PageHeader
          title="Operations Overview"
          description="Monitor rural deliveries, manage delivery agents, and oversee last-mile operations."
          breadcrumbs={
            <div className="flex items-center gap-2 text-xs text-muted">
              <span>Admin Portal</span>
              <span>/</span>
              <span className="font-semibold text-forest">Overview</span>
            </div>
          }
          actions={
            <Button size="sm" variant="outline" onClick={fetchDashboard}>
              Refresh Data
            </Button>
          }
        />

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={fetchDashboard}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Operational statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <Stat
            title="Total Parcels"
            value={data.totalParcels}
            detail="Registered in the platform"
          />
          <Stat
            title="Active Deliveries"
            value={activeParcels}
            detail="Based on the loaded parcel records"
          />
          <Stat
            title="Delivery Agents"
            value={data.totalAgents}
            detail={`${onlineAgents} currently online`}
          />
          <Stat
            title="Pending Reschedules"
            value={data.requests.length}
            detail="Awaiting admin review"
          />
        </div>

        {/* Delivery operations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Delivery Operations</CardTitle>
              <CardDescription>
                Current assignment progress from the delivery team.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <MiniStat label="Active Assignments" value={activeAssignments} />
                <MiniStat label="Completed" value={completedAssignments} />
                <MiniStat label="Total Loaded" value={data.assignments.length} />
              </div>

              <div className="mt-6 space-y-3">
                {data.assignments.slice(0, 5).map((assignment) => (
                  <div
                    key={assignment.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-primary">
                        {assignment.parcel?.trackingId ||
                          assignment.parcel?.externalOrderId ||
                          "Parcel assignment"}
                      </p>
                      <p className="text-xs text-muted mt-1">
                        Agent: {assignment.agent?.name || "Not available"}
                      </p>
                    </div>
                    <Badge
                      variant={
                        assignment.status === "COMPLETED"
                          ? "success"
                          : assignment.status === "REJECTED"
                          ? "danger"
                          : "amber"
                      }
                    >
                      {assignment.status.replaceAll("_", " ")}
                    </Badge>
                  </div>
                ))}

                {!loading && data.assignments.length === 0 && (
                  <Empty text="No delivery assignments found." />
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Agent Availability</CardTitle>
              <CardDescription>
                Delivery team availability overview.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <MiniStat label="Online" value={onlineAgents} />
                <MiniStat
                  label="Busy"
                  value={
                    data.agents.filter(
                      (a) => a.availabilityStatus === "BUSY"
                    ).length
                  }
                />
                <MiniStat
                  label="Offline"
                  value={
                    data.agents.filter(
                      (a) => a.availabilityStatus === "OFFLINE"
                    ).length
                  }
                />
                <MiniStat
                  label="Pending Verification"
                  value={
                    data.agents.filter(
                      (a) => a.verificationStatus === "PENDING"
                    ).length
                  }
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Parcel monitoring */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Parcels</CardTitle>
            <CardDescription>
              Latest parcel records across the platform.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted border-b border-border">
                    <th className="py-3 pr-4">Tracking ID</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Courier</th>
                    <th className="py-3 pr-4">Destination</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.parcels.slice(0, 8).map((parcel) => (
                    <tr key={parcel.id} className="border-b border-border last:border-0">
                      <td className="py-3 pr-4 font-mono text-xs font-semibold text-forest">
                        {parcel.trackingId || parcel.externalOrderId || "N/A"}
                      </td>
                      <td className="py-3 pr-4">
                        {parcel.user?.name || "Unknown"}
                      </td>
                      <td className="py-3 pr-4">
                        {parcel.courierProvider}
                      </td>
                      <td className="py-3 pr-4 text-muted">
                        {parcel.address?.village || "Not assigned"}
                        {parcel.address?.district
                          ? `, ${parcel.address.district}`
                          : ""}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={parcel.currentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!loading && data.parcels.length === 0 && (
              <Empty text="No parcels have been registered yet." />
            )}
          </CardContent>
        </Card>

        {/* Reschedule review */}
        <Card>
          <CardHeader>
            <CardTitle>Reschedule Requests</CardTitle>
            <CardDescription>
              Review and respond to customer delivery reschedule requests.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.requests.map((request) => (
                <div
                  key={request.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-4 last:border-0"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-primary">
                      {request.requester?.name || "Customer"} —{" "}
                      {request.parcel?.trackingId || "Parcel"}
                    </p>
                    <p className="text-xs text-muted">
                      {request.parcel?.courierProvider || "Courier unavailable"}
                    </p>
                    <p className="text-xs text-muted">
                      Requested slot:{" "}
                      {request.requestedSlot?.template?.name || "Not specified"}
                    </p>
                    {request.reason && (
                      <p className="text-xs text-primary">
                        Reason: {request.reason}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={reviewingId === request.id}
                      onClick={() => reviewRequest(request.id, "REJECTED")}
                    >
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      disabled={reviewingId === request.id}
                      onClick={() => reviewRequest(request.id, "APPROVED")}
                    >
                      {reviewingId === request.id ? "Processing..." : "Approve"}
                    </Button>
                  </div>
                </div>
              ))}

              {!loading && data.requests.length === 0 && (
                <Empty text="No pending reschedule requests." />
              )}
            </div>
          </CardContent>
        </Card>

        {/* Audit activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent System Activity</CardTitle>
            <CardDescription>
              Latest recorded actions across Nexora.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-primary">
                      {log.actionType || log.description || "System activity"}
                    </p>
                    <p className="text-xs text-muted mt-1">
                      {log.actor?.name || "System"}
                      {log.parcel?.trackingId
                        ? ` • ${log.parcel.trackingId}`
                        : ""}
                    </p>
                  </div>
                  <span className="text-xs text-muted whitespace-nowrap">
                    {log.createdAt
                      ? new Date(log.createdAt).toLocaleDateString()
                      : ""}
                  </span>
                </div>
              ))}

              {!loading && data.logs.length === 0 && (
                <Empty text="No audit activity available." />
              )}
            </div>
          </CardContent>
        </Card>

        {loading && (
          <p className="text-center text-xs text-muted">
            Loading operational data...
          </p>
        )}
      </div>
    </AppLayout>
  );
}

function Stat({
  title,
  value,
  detail,
}: {
  title: string;
  value: number;
  detail: string;
}) {
  return (
    <Card className="p-5">
      <p className="text-xs font-medium text-muted">{title}</p>
      <p className="text-3xl font-bold text-primary mt-2">{value}</p>
      <p className="text-xs text-muted mt-2">{detail}</p>
    </Card>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-forest-sage/50 p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-xl font-bold text-forest mt-1">{value}</p>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="py-6 text-center text-sm text-muted">{text}</p>
  );
}
