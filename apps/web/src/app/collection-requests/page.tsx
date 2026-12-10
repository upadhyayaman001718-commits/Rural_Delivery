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
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { apiFetch } from "@/lib/api";

interface CollectionPoint {
  id: string;
  shopName: string;
  houseNumber: string;
  village: string;
  district: string;
  state: string;
  pincode: string;
  contactPhone: string;
  operatingHours: string;
  holdingCapacity: number;
  serviceArea: { name: string };
}

interface CollectionRequest {
  id: string;
  status: string;
  createdAt: string;
  parcel: {
    trackingId?: string;
    platform: string;
    productName?: string;
  };
  customer: {
    name: string;
    phone: string;
  };
  collectionPoint: {
    shopName: string;
  };
}

export default function CollectionRequestsPartnerPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [points, setPoints] = useState<CollectionPoint[]>([]);
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && (!user || !user.roles?.includes("COLLECTION_PARTNER"))) {
      if (!user) router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchPartnerData();
    }
  }, [user]);

  const fetchPartnerData = async () => {
    try {
      setDataLoading(true);
      const [cpRes, reqRes] = await Promise.all([
        apiFetch<CollectionPoint[] | { data: CollectionPoint[] }>("/collection-points").catch(() => []),
        apiFetch<CollectionRequest[] | { data: CollectionRequest[] }>("/collection-points/requests").catch(() => []),
      ]);

      setPoints(Array.isArray(cpRes) ? cpRes : (cpRes as any).data || []);
      setRequests(Array.isArray(reqRes) ? reqRes : (reqRes as any).data || []);
    } catch (err) {
      console.error("Failed to fetch collection partner data", err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleUpdateStatus = async (requestId: string, newStatus: string) => {
    try {
      await apiFetch(`/collection-points/requests/${requestId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      fetchPartnerData();
    } catch (err: any) {
      alert(err.message || "Failed to update collection request status");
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
      header: "Request ID",
      accessor: (item) => (
        <span className="font-mono text-xs font-semibold text-forest bg-forest-sage px-2 py-1 rounded">
          {item.id.slice(0, 8)}...
        </span>
      ),
    },
    {
      header: "Customer & Phone",
      accessor: (item) => (
        <div>
          <p className="text-sm font-semibold text-primary">{item.customer?.name || "Customer"}</p>
          <p className="text-xs text-muted font-mono">{item.customer?.phone || "N/A"}</p>
        </div>
      ),
    },
    {
      header: "Parcel / Platform",
      accessor: (item) => (
        <div>
          <span className="font-semibold text-primary">{item.parcel?.platform || "Inbound Shipment"}</span>
          <span className="text-xs text-muted block font-mono">{item.parcel?.trackingId || item.parcel?.productName}</span>
        </div>
      ),
    },
    {
      header: "Status",
      accessor: (item) => <Badge variant="info">{item.status}</Badge>,
    },
    {
      header: "Actions",
      accessor: (item) => (
        <div className="flex items-center gap-2">
          {item.status === "REQUESTED" && (
            <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(item.id, "ACCEPTED")}>
              Accept
            </Button>
          )}
          {item.status === "ACCEPTED" && (
            <Button size="sm" onClick={() => handleUpdateStatus(item.id, "PARCEL_RECEIVED")}>
              Mark Received
            </Button>
          )}
          {item.status === "PARCEL_RECEIVED" && (
            <Button size="sm" onClick={() => handleUpdateStatus(item.id, "READY_FOR_COLLECTION")}>
              Ready for Pickup
            </Button>
          )}
          {item.status === "READY_FOR_COLLECTION" && (
            <Button size="sm" variant="secondary" onClick={() => handleUpdateStatus(item.id, "COLLECTED")}>
              Complete Handover
            </Button>
          )}
          {item.status === "COLLECTED" && (
            <span className="text-xs font-semibold text-emerald-700">Collected ✓</span>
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
      activePath="/collection-requests"
    >
      <div className="space-y-8 animate-in fade-in duration-300">
        <PageHeader
          title="Collection Partner Hub"
          description="Manage inbound parcel handovers, local holding capacity, and customer pickup requests."
        />

        {/* Collection Points Managed */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-primary tracking-tight">Assigned Collection Hubs</h2>
          {points.length === 0 ? (
            <Card className="p-6 text-center bg-white">
              <p className="text-sm text-muted">No collection points currently assigned to your partner profile.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {points.map((pt) => (
                <Card key={pt.id} className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-forest bg-forest-sage px-2 py-0.5 rounded">
                      Active Hub
                    </span>
                    <span className="text-xs text-muted">Capacity: {pt.holdingCapacity} parcels</span>
                  </div>
                  <h3 className="text-base font-semibold text-primary">{pt.shopName}</h3>
                  <p className="text-xs text-muted mt-1">
                    {pt.houseNumber}, {pt.village}, {pt.district} - {pt.pincode}
                  </p>
                  <p className="text-xs text-muted mt-2">Hours: {pt.operatingHours}</p>
                  <p className="text-xs text-muted">Phone: {pt.contactPhone}</p>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Requests Table */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-primary tracking-tight">Incoming Collection Requests</h2>
          <Table
            data={requests}
            columns={columns}
            keyExtractor={(item) => item.id}
            emptyMessage="No incoming collection requests."
            isLoading={dataLoading}
          />
        </div>
      </div>
    </AppLayout>
  );
}
