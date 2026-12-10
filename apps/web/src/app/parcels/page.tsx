"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, RoleType } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge, DeliveryStatus } from "@/components/shared/StatusBadge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Table, Column } from "@/components/ui/Table";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { apiFetch } from "@/lib/api";

interface Parcel {
  id: string;
  trackingId?: string;
  externalOrderId?: string;
  platform: string;
  courierProvider: string;
  currentStatus: DeliveryStatus;
  expectedDeliveryAt?: string;
  productName?: string;
  price?: number;
  currency?: string;
  orderDate?: string;
  address?: {
    recipientName: string;
    village: string;
    district: string;
    pincode: string;
    phone: string;
  };
  events?: {
    id: string;
    status: DeliveryStatus;
    description: string;
    eventTime: string;
    source: string;
  }[];
}

export default function ParcelsPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Modals
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // New Parcel Form
  const [newPlatform, setNewPlatform] = useState("Flipkart");
  const [newCourier, setNewCourier] = useState("Ekart Rural");
  const [newTrackingId, setNewTrackingId] = useState("");
  const [newProductName, setNewProductName] = useState("");
  const [newPrice, setNewPrice] = useState("");

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchParcels();
    }
  }, [user]);

  const fetchParcels = async () => {
    try {
      setDataLoading(true);
      const res = await apiFetch<{ parcels: Parcel[] } | Parcel[]>("/parcels").catch(() => []);
      const list = Array.isArray(res) ? res : (res as any).parcels || [];
      setParcels(list);
    } catch (err) {
      console.error("Failed to fetch parcels", err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleCreateParcel = async () => {
    try {
      await apiFetch("/parcels", {
        method: "POST",
        body: JSON.stringify({
          platform: newPlatform,
          courierProvider: newCourier,
          trackingId: newTrackingId || undefined,
          productName: newProductName || undefined,
          price: newPrice ? parseFloat(newPrice) : undefined,
        }),
      });
      setIsNewModalOpen(false);
      setNewTrackingId("");
      setNewProductName("");
      setNewPrice("");
      fetchParcels();
    } catch (err: any) {
      alert(err.message || "Failed to create parcel");
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  const filteredParcels = parcels.filter((p) => {
    const matchesSearch =
      (p.trackingId && p.trackingId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.productName && p.productName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      p.platform.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || p.currentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const parcelColumns: Column<Parcel>[] = [
    {
      header: "Tracking ID",
      accessor: (item) => (
        <span className="font-mono text-xs font-semibold text-forest bg-forest-sage px-2 py-1 rounded">
          {item.trackingId || item.externalOrderId || "N/A"}
        </span>
      ),
    },
    {
      header: "Platform / Courier",
      accessor: (item) => (
        <div>
          <span className="font-semibold text-primary">{item.platform}</span>
          <span className="text-xs text-muted block">{item.courierProvider}</span>
        </div>
      ),
    },
    {
      header: "Product",
      accessor: (item) => item.productName || "General Rural Parcel",
    },
    {
      header: "Status",
      accessor: (item) => <StatusBadge status={item.currentStatus} />,
    },
    {
      header: "Expected Delivery",
      accessor: (item) =>
        item.expectedDeliveryAt
          ? new Date(item.expectedDeliveryAt).toLocaleDateString()
          : "Standard Schedule",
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
      activePath="/parcels"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="My Parcels"
          description="Track and manage all inbound rural deliveries and order shipments."
          actions={
            <Button size="sm" onClick={() => setIsNewModalOpen(true)}>
              + Register New Parcel
            </Button>
          }
        />

        {/* Filters and Search Bar */}
        <Card className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-72">
            <Input
              placeholder="Search by tracking ID, product..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-56">
            <Select
              options={[
                { label: "All Statuses", value: "ALL" },
                { label: "Created", value: "CREATED" },
                { label: "Hub Received", value: "HUB_RECEIVED" },
                { label: "Out For Delivery", value: "OUT_FOR_DELIVERY" },
                { label: "Delivered", value: "DELIVERED" },
                { label: "Rescheduled", value: "RESCHEDULED" },
              ]}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
        </Card>

        {/* Parcels Table */}
        <Table
          data={filteredParcels}
          columns={parcelColumns}
          keyExtractor={(item) => item.id}
          onRowClick={(item) => {
            setSelectedParcel(item);
            setIsDetailModalOpen(true);
          }}
          emptyMessage="No parcels match your search criteria."
          isLoading={dataLoading}
        />
      </div>

      {/* Parcel Detail Modal */}
      {selectedParcel && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`Parcel Details — ${selectedParcel.trackingId || selectedParcel.id}`}
          description={`Shipped via ${selectedParcel.courierProvider} (${selectedParcel.platform})`}
          footer={
            <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
              Close
            </Button>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 bg-warm p-4 rounded-xl">
              <div>
                <span className="text-xs text-muted block">Current Status</span>
                <div className="mt-1">
                  <StatusBadge status={selectedParcel.currentStatus} />
                </div>
              </div>
              <div>
                <span className="text-xs text-muted block">Expected Delivery</span>
                <span className="text-sm font-semibold text-primary mt-1 block">
                  {selectedParcel.expectedDeliveryAt
                    ? new Date(selectedParcel.expectedDeliveryAt).toLocaleDateString()
                    : "Standard Schedule"}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                Product Information
              </h4>
              <p className="text-sm font-semibold text-primary">
                {selectedParcel.productName || "General Rural Package"}
              </p>
              {selectedParcel.price && (
                <p className="text-xs text-muted mt-1">
                  Declared Value: ₹{selectedParcel.price} {selectedParcel.currency || "INR"}
                </p>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                Tracking History & Events
              </h4>
              {selectedParcel.events && selectedParcel.events.length > 0 ? (
                <div className="space-y-2">
                  {selectedParcel.events.map((evt) => (
                    <div key={evt.id} className="p-3 bg-white border border-border rounded-lg text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-forest">{evt.description}</span>
                        <span className="text-muted">{new Date(evt.eventTime).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted bg-warm p-3 rounded-lg">
                  Standard tracking active. Initial import recorded in Nexora intelligence hub.
                </p>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Register Parcel Modal */}
      <Modal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        title="Register New Parcel"
        description="Add an inbound order to track through Nexora."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsNewModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateParcel}>Register</Button>
          </>
        }
      >
        <form onSubmit={(e) => {
          e.preventDefault();
          handleCreateParcel();
        }} className="space-y-4">
          <Select
            label="Platform"
            options={[
              { label: "Flipkart", value: "Flipkart" },
              { label: "Amazon India", value: "Amazon" },
              { label: "Meesho", value: "Meesho" },
              { label: "Other", value: "Other" },
            ]}
            value={newPlatform}
            onChange={(e) => setNewPlatform(e.target.value)}
          />
          <Input
            label="Courier Provider"
            placeholder="Ekart Rural"
            value={newCourier}
            onChange={(e) => setNewCourier(e.target.value)}
            required
          />
          <Input
            label="Tracking ID"
            placeholder="RD-1234-IN"
            value={newTrackingId}
            onChange={(e) => setNewTrackingId(e.target.value)}
          />
          <Input
            label="Product Name"
            placeholder="Seeds & Fertilizer"
            value={newProductName}
            onChange={(e) => setNewProductName(e.target.value)}
          />
          <Input
            label="Declared Price (INR)"
            placeholder="499"
            type="number"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
          />
        </form>
      </Modal>
    </AppLayout>
  );
}
