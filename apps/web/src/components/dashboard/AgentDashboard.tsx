
"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/Card";
import { apiFetch } from "@/lib/api";

type AssignmentStatus =
  | "ASSIGNED"
  | "ACCEPTED"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

interface DeliveryAssignment {
  id: string;
  status: AssignmentStatus;
  notes?: string | null;
  parcel?: {
    id: string;
    trackingId?: string;
    currentStatus?: string;
    address?: Record<string, unknown> | null;
    user?: {
      name?: string;
      phone?: string;
    };
  };
  deliverySlot?: {
    startTime?: string;
    endTime?: string;
    template?: {
      name?: string;
    };
  };
}

function formatAddress(address?: Record<string, unknown> | null) {
  if (!address) return "Address details unavailable";

  const fields = [
    "houseNumber",
    "addressLine1",
    "addressLine2",
    "village",
    "locality",
    "district",
    "state",
    "pincode",
  ];

  const parts = fields
    .map((field) => address[field])
    .filter(
      (value): value is string | number =>
        typeof value === "string" || typeof value === "number"
    )
    .map(String)
    .filter(Boolean);

  return parts.length
    ? parts.join(", ")
    : "Address details unavailable";
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ASSIGNED: "bg-blue-100 text-blue-700",
    ACCEPTED: "bg-amber-100 text-amber-700",
    COMPLETED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
    CANCELLED: "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function AgentDashboard() {
  const { user, currentRole, setCurrentRole } = useAuth();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [assignments, setAssignments] = useState<DeliveryAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadAssignments = useCallback(async () => {
    try {
      setError("");
      const data = await apiFetch<DeliveryAssignment[]>(
        "/delivery-assignments"
      );
      setAssignments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your delivery assignments."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAssignments();
  }, [loadAssignments]);

  const updateAssignment = async (
    id: string,
    status: AssignmentStatus
  ) => {
    try {
      setUpdatingId(id);
      setError("");

      await apiFetch(`/delivery-assignments/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      await loadAssignments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update the delivery assignment."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const assignedCount = assignments.filter(
    (item) => item.status === "ASSIGNED"
  ).length;

  const acceptedCount = assignments.filter(
    (item) => item.status === "ACCEPTED"
  ).length;

  const completedCount = assignments.filter(
    (item) => item.status === "COMPLETED"
  ).length;

  const stats = [
    { label: "Total Assignments", value: assignments.length },
    { label: "Awaiting Response", value: assignedCount },
    { label: "Accepted", value: acceptedCount },
    { label: "Completed", value: completedCount },
  ];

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
      <div className="space-y-6">
        <PageHeader
          title={`Welcome, ${user?.name || "Delivery Agent"}`}
          description="Manage your assigned deliveries and update parcel progress."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="p-5">
              <p className="text-sm text-muted">{stat.label}</p>
              <p className="mt-2 text-3xl font-bold text-forest">
                {isLoading ? "..." : stat.value}
              </p>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>My Delivery Tasks</CardTitle>
              <button
                onClick={() => void loadAssignments()}
                disabled={isLoading}
                className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                Refresh
              </button>
            </div>
          </CardHeader>

          <CardContent>
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {isLoading ? (
              <p className="py-8 text-center text-sm text-muted">
                Loading your delivery assignments...
              </p>
            ) : assignments.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted">
                No delivery assignments found.
              </p>
            ) : (
              <div className="space-y-4">
                {assignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {assignment.parcel?.trackingId ||
                            "Tracking ID unavailable"}
                        </p>
                        <p className="mt-1 text-sm text-muted">
                          Customer:{" "}
                          {assignment.parcel?.user?.name || "Not available"}
                        </p>
                        <p className="text-sm text-muted">
                          Phone:{" "}
                          {assignment.parcel?.user?.phone || "Not available"}
                        </p>
                      </div>

                      <StatusBadge status={assignment.status} />
                    </div>

                    <div className="mt-4 space-y-2 text-sm">
                      <p>
                        <span className="font-medium">Delivery address: </span>
                        {formatAddress(assignment.parcel?.address)}
                      </p>

                      <p>
                        <span className="font-medium">Parcel status: </span>
                        {assignment.parcel?.currentStatus || "Not available"}
                      </p>

                      {assignment.deliverySlot?.template?.name && (
                        <p>
                          <span className="font-medium">Delivery slot: </span>
                          {assignment.deliverySlot.template.name}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {assignment.status === "ASSIGNED" && (
                        <>
                          <button
                            onClick={() =>
                              void updateAssignment(
                                assignment.id,
                                "ACCEPTED"
                              )
                            }
                            disabled={updatingId === assignment.id}
                            className="rounded-lg bg-forest px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                          >
                            {updatingId === assignment.id
                              ? "Updating..."
                              : "Accept Delivery"}
                          </button>

                          <button
                            onClick={() =>
                              void updateAssignment(
                                assignment.id,
                                "REJECTED"
                              )
                            }
                            disabled={updatingId === assignment.id}
                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {assignment.status === "ACCEPTED" && (
                        <button
                          onClick={() =>
                            void updateAssignment(
                              assignment.id,
                              "COMPLETED"
                            )
                          }
                          disabled={updatingId === assignment.id}
                          className="rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                        >
                          {updatingId === assignment.id
                            ? "Updating..."
                            : "Mark as Completed"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
