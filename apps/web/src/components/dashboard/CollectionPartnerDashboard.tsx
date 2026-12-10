
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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

type CollectionStatus =
  | "REQUESTED"
  | "ACCEPTED"
  | "PARCEL_RECEIVED"
  | "READY_FOR_COLLECTION"
  | "COLLECTED"
  | "EXPIRED"
  | "ESCALATED";

interface CollectionRequest {
  id: string;
  status: CollectionStatus;
  createdAt: string;
  acceptedAt?: string | null;
  parcelReceivedAt?: string | null;
  readyForCollectionAt?: string | null;
  collectedAt?: string | null;
  holdingExpiryAt?: string | null;
  parcel?: {
    id: string;
    trackingId?: string;
    currentStatus?: string;
  };
  customer?: {
    id: string;
    name?: string;
    phone?: string;
  };
  collectionPoint?: {
    id: string;
    ownerUserId: string;
    shopName?: string;
    contactPhone?: string;
    village?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
}

const statusStyles: Record<string, string> = {
  REQUESTED: "bg-blue-100 text-blue-700",
  ACCEPTED: "bg-amber-100 text-amber-700",
  PARCEL_RECEIVED: "bg-purple-100 text-purple-700",
  READY_FOR_COLLECTION: "bg-green-100 text-green-700",
  COLLECTED: "bg-gray-100 text-gray-700",
  EXPIRED: "bg-red-100 text-red-700",
  ESCALATED: "bg-orange-100 text-orange-700",
};

const nextAction: Partial<
  Record<CollectionStatus, { status: CollectionStatus; label: string }>
> = {
  REQUESTED: { status: "ACCEPTED", label: "Accept Request" },
  ACCEPTED: { status: "PARCEL_RECEIVED", label: "Mark Parcel Received" },
  PARCEL_RECEIVED: {
    status: "READY_FOR_COLLECTION",
    label: "Ready for Collection",
  },
  READY_FOR_COLLECTION: { status: "COLLECTED", label: "Confirm Collection" },
};

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        statusStyles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function CollectionPartnerDashboard() {
  const { user, currentRole, setCurrentRole } = useAuth();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRequests = useCallback(async () => {
    try {
      setError("");

      const data = await apiFetch<CollectionRequest[]>(
        "/collection-points/requests"
      );

      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load collection requests."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  // Show only requests belonging to collection points owned by this user.
  const myRequests = useMemo(
    () =>
      requests.filter(
        (request) =>
          request.collectionPoint?.ownerUserId === user?.id
      ),
    [requests, user?.id]
  );

  const filteredRequests = useMemo(
    () =>
      activeFilter === "ALL"
        ? myRequests
        : myRequests.filter((request) => request.status === activeFilter),
    [myRequests, activeFilter]
  );

  const today = new Date().toDateString();

  const incomingCount = myRequests.filter((request) =>
    ["REQUESTED", "ACCEPTED", "PARCEL_RECEIVED"].includes(request.status)
  ).length;

  const readyCount = myRequests.filter(
    (request) => request.status === "READY_FOR_COLLECTION"
  ).length;

  const collectedToday = myRequests.filter(
    (request) =>
      request.status === "COLLECTED" &&
      request.collectedAt &&
      new Date(request.collectedAt).toDateString() === today
  ).length;

  const updateStatus = async (
    requestId: string,
    status: CollectionStatus
  ) => {
    try {
      setUpdatingId(requestId);
      setError("");
      setSuccess("");

      await apiFetch(`/collection-points/requests/${requestId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setSuccess("Collection request updated successfully.");
      await loadRequests();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update collection request."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const stats = [
    { label: "Incoming Parcels", value: incomingCount },
    { label: "Ready for Collection", value: readyCount },
    { label: "Collected Today", value: collectedToday },
    { label: "Total Requests", value: myRequests.length },
  ];

  const filters = [
    "ALL",
    "REQUESTED",
    "ACCEPTED",
    "PARCEL_RECEIVED",
    "READY_FOR_COLLECTION",
    "COLLECTED",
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
          title={`Welcome, ${user?.name || "Collection Partner"}`}
          description="Manage incoming parcels and customer collection handovers."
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle>Collection Queue</CardTitle>

              <button
                onClick={() => void loadRequests()}
                disabled={isLoading}
                className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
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

            {success && (
              <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {success}
              </div>
            )}

            <div className="mb-5 flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-full px-3 py-2 text-xs font-medium ${
                    activeFilter === filter
                      ? "bg-forest text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {filter.replaceAll("_", " ")}
                </button>
              ))}
            </div>

            {isLoading ? (
              <p className="py-10 text-center text-sm text-muted">
                Loading collection requests...
              </p>
            ) : filteredRequests.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted">
                No collection requests found for this filter.
              </p>
            ) : (
              <div className="space-y-4">
                {filteredRequests.map((request) => {
                  const action = nextAction[request.status];

                  return (
                    <div
                      key={request.id}
                      className="rounded-xl border border-gray-200 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-gray-900">
                            {request.parcel?.trackingId ||
                              "Tracking ID unavailable"}
                          </p>
                          <p className="mt-1 text-sm text-muted">
                            Customer: {request.customer?.name || "Unknown"}
                          </p>
                          <p className="text-sm text-muted">
                            Phone: {request.customer?.phone || "Not available"}
                          </p>
                        </div>

                        <StatusBadge status={request.status} />
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                        <div>
                          <p className="text-muted">Collection Point</p>
                          <p className="font-medium">
                            {request.collectionPoint?.shopName || "Unknown"}
                          </p>
                        </div>

                        <div>
                          <p className="text-muted">Location</p>
                          <p className="font-medium">
                            {[
                              request.collectionPoint?.village,
                              request.collectionPoint?.district,
                              request.collectionPoint?.state,
                              request.collectionPoint?.pincode,
                            ]
                              .filter(Boolean)
                              .join(", ") || "Not available"}
                          </p>
                        </div>

                        <div>
                          <p className="text-muted">Request Created</p>
                          <p className="font-medium">
                            {formatDate(request.createdAt)}
                          </p>
                        </div>

                        <div>
                          <p className="text-muted">Holding Expiry</p>
                          <p className="font-medium">
                            {formatDate(request.holdingExpiryAt)}
                          </p>
                        </div>
                      </div>

                      {action && (
                        <div className="mt-4 border-t pt-4">
                          <button
                            onClick={() =>
                              void updateStatus(request.id, action.status)
                            }
                            disabled={updatingId === request.id}
                            className="rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                          >
                            {updatingId === request.id
                              ? "Updating..."
                              : action.label}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
