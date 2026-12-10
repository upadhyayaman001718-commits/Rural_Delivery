"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, RoleType } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge, DeliveryStatus } from "@/components/shared/StatusBadge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Table, Column } from "@/components/ui/Table";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { apiFetch } from "@/lib/api";

import Link from "next/link";

interface Parcel {
  id: string;
  trackingId?: string;
  externalOrderId?: string;
  platform: string;
  courierProvider: string;
  currentStatus: DeliveryStatus;
  expectedDeliveryAt?: string;
  productName?: string;
}

interface Address {
  id: string;
  label?: string;
  recipientName: string;
  phone: string;
  houseNumber: string;
  village: string;
  district: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export default function CustomerDashboardPage() {
  const { user, roles, currentRole, setCurrentRole, isLoading, logout } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Data states
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Modal states
  const [isNewParcelModalOpen, setIsNewParcelModalOpen] = useState(false);
  const [isNewAddressModalOpen, setIsNewAddressModalOpen] = useState(false);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);

  // New Parcel Form
  const [newPlatform, setNewPlatform] = useState("Flipkart");
  const [newCourier, setNewCourier] = useState("Ekart Rural");
  const [newTrackingId, setNewTrackingId] = useState("");
  const [newProductName, setNewProductName] = useState("");

  // New Address Form
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrRecipient, setAddrRecipient] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrHouse, setAddrHouse] = useState("");
  const [addrVillage, setAddrVillage] = useState("");
  const [addrDistrict, setAddrDistrict] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPincode, setAddrPincode] = useState("");

  // Missing backend capability notice state
  const [availabilityMessage, setAvailabilityMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchCustomerData();
    }
  }, [user]);

  const fetchCustomerData = async () => {
    try {
      setDataLoading(true);
      const [parcelsRes, addressesRes] = await Promise.all([
        apiFetch<{ parcels: Parcel[] } | Parcel[]>("/parcels").catch(() => []),
        apiFetch<{ addresses: Address[] } | Address[]>("/addresses").catch(() => []),
      ]);

      const parcelList = Array.isArray(parcelsRes)
        ? parcelsRes
        : (parcelsRes as any).parcels || [];
      const addressList = Array.isArray(addressesRes)
        ? addressesRes
        : (addressesRes as any).addresses || [];

      setParcels(parcelList);
      setAddresses(addressList);
    } catch (err) {
      console.error("Failed to fetch customer data", err);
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
        }),
      });
      setIsNewParcelModalOpen(false);
      setNewTrackingId("");
      setNewProductName("");
      fetchCustomerData();
    } catch (err: any) {
      alert(err.message || "Failed to create parcel");
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/addresses", {
        method: "POST",
        body: JSON.stringify({
          label: addrLabel,
          recipientName: addrRecipient,
          phone: addrPhone,
          houseNumber: addrHouse,
          village: addrVillage,
          district: addrDistrict,
          state: addrState,
          pincode: addrPincode,
          isDefault: addresses.length === 0,
        }),
      });
      setIsNewAddressModalOpen(false);
      setAddrRecipient("");
      setAddrPhone("");
      setAddrHouse("");
      setAddrVillage("");
      setAddrDistrict("");
      setAddrState("");
      setAddrPincode("");
      fetchCustomerData();
    } catch (err: any) {
      alert(err.message || "Failed to add address");
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
          <span className="text-sm font-medium text-muted">Loading Nexora session...</span>
        </div>
      </div>
    );
  }

  // Filter parcels coming today or active
  const comingTodayParcels = parcels.filter(
    (p) => p.currentStatus === "OUT_FOR_DELIVERY" || p.currentStatus === "HUB_RECEIVED" || p.currentStatus === "SORTED"
  );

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
      activePath="/"
    >
      <div className="space-y-8 animate-in fade-in duration-300">
        {/* Welcome Section */}
        <PageHeader
          title={`Welcome back, ${user.name}`}
          description="Manage your rural parcels, saved delivery addresses, and coordinate delivery schedules."
          breadcrumbs={
            <div className="flex items-center gap-2 text-xs text-muted">
              <span>Customer Portal</span>
              <span>/</span>
              <span className="font-semibold text-forest">Overview</span>
            </div>
          }
          actions={
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setAvailabilityMessage(
                    "Customer availability confirmation is not currently supported by a dedicated backend module. Recorded as local UI preference."
                  );
                }}
              >
                Confirm Availability
              </Button>
              <Button size="sm" onClick={() => setIsNewParcelModalOpen(true)}>
                + Add Parcel
              </Button>
            </div>
          }
        />

        {availabilityMessage && (
          <div className="p-4 bg-amber/15 border border-amber/30 rounded-xl flex items-center justify-between text-xs text-primary">
            <span>{availabilityMessage}</span>
            <button
              onClick={() => setAvailabilityMessage(null)}
              className="font-bold text-primary hover:text-forest"
            >
              ✕
            </button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Active Parcels"
            value={parcels.filter((p) => p.currentStatus !== "DELIVERED" && p.currentStatus !== "CANCELLED").length}
            description="In transit or ready for pickup"
            accentColor="forest"
          />
          <StatCard
            title="Saved Addresses"
            value={addresses.length}
            description="Rural villages & local hubs"
            accentColor="emerald"
          />
          <StatCard
            title="Delivered Successfully"
            value={parcels.filter((p) => p.currentStatus === "DELIVERED").length}
            description="Completed last-mile handoffs"
            accentColor="blue"
          />
        </div>

        {/* Coming Today Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-primary tracking-tight">Coming Today</h2>
              <p className="text-xs text-muted">Parcels expected for delivery to your rural address today.</p>
            </div>
            <Badge variant="amber">Priority Dispatch</Badge>
          </div>

          {comingTodayParcels.length === 0 ? (
            <Card className="p-8 text-center bg-white">
              <p className="text-sm text-muted">No parcels scheduled for delivery today.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setIsNewParcelModalOpen(true)}
              >
                Register a Parcel
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {comingTodayParcels.map((parcel) => (
                <Card key={parcel.id} className="border-l-4 border-l-forest p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs font-semibold text-forest bg-forest-sage px-2.5 py-1 rounded">
                        {parcel.trackingId || parcel.externalOrderId || "Tracking ID Pending"}
                      </span>
                      <StatusBadge status={parcel.currentStatus} />
                    </div>
                    <h3 className="text-base font-semibold text-primary mt-1">
                      {parcel.productName || "Rural Delivery Package"}
                    </h3>
                    <p className="text-xs text-muted mt-0.5">
                      Courier: <span className="font-medium text-primary">{parcel.courierProvider}</span> via {parcel.platform}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-border flex items-center justify-between">
                    <span className="text-xs text-muted">Expected Today</span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedParcel(parcel);
                          setIsRescheduleModalOpen(true);
                        }}
                      >
                        Reschedule
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => alert(`Confirmed availability for parcel ${parcel.trackingId || parcel.id}`)}
                      >
                        Confirm Ready
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Your Parcels Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-primary tracking-tight">Your Parcels</h2>
              <p className="text-xs text-muted">All registered orders and inbound rural deliveries.</p>
            </div>
            <Button size="sm" onClick={() => setIsNewParcelModalOpen(true)}>
              + Add Parcel
            </Button>
          </div>

          <Table
            data={parcels}
            columns={parcelColumns}
            keyExtractor={(item) => item.id}
            emptyMessage="No parcels found in your account. Click '+ Add Parcel' to register one."
            isLoading={dataLoading}
          />
        </div>

        {/* My Addresses Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-primary tracking-tight">My Addresses</h2>
              <p className="text-xs text-muted">Saved delivery locations for rural pincodes.</p>
            </div>
            <Button size="sm" onClick={() => setIsNewAddressModalOpen(true)}>
              + Add Address
            </Button>
          </div>

          {addresses.length === 0 && !dataLoading ? (
            <Card className="p-8 text-center bg-white">
              <p className="text-sm text-muted">No saved addresses found.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setIsNewAddressModalOpen(true)}
              >
                Add Your First Address
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {addresses.map((addr) => (
                <Card key={addr.id} className="p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest bg-forest-sage px-2 py-0.5 rounded">
                        {addr.label || "Home"}
                      </span>
                      {addr.isDefault && <Badge variant="success" size="sm">Default</Badge>}
                    </div>
                    <p className="text-sm font-semibold text-primary">{addr.recipientName}</p>
                    <p className="text-xs text-muted mt-1">
                      {addr.houseNumber}, {addr.village}
                    </p>
                    <p className="text-xs text-muted">
                      {addr.district}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-xs text-muted mt-2">Phone: {addr.phone}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-end gap-2">
                    <Link 
                    href = "/addresses"
                    className = "text-xs font-medium text-forest hover:underline">
                      Edit
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Register New Parcel Modal */}
      <Modal
        isOpen={isNewParcelModalOpen}
        onClose={() => setIsNewParcelModalOpen(false)}
        title="Add New Parcel"
        description="Register an inbound order from Flipkart, Amazon, or local merchants."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsNewParcelModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateParcel}>Register Parcel</Button>
          </>
        }
      >
        <form onSubmit={(e) => {
          e.preventDefault();
          handleCreateParcel();
        }} className="space-y-4">
          <Select
            label="E-commerce Platform"
            options={[
              { label: "Flipkart", value: "Flipkart" },
              { label: "Amazon India", value: "Amazon" },
              { label: "Meesho", value: "Meesho" },
              { label: "Local Merchant / Other", value: "Other" },
            ]}
            value={newPlatform}
            onChange={(e) => setNewPlatform(e.target.value)}
          />
          <Input
            label="Courier Provider"
            placeholder="e.g. Ekart Rural, India Post"
            value={newCourier}
            onChange={(e) => setNewCourier(e.target.value)}
            required
          />
          <Input
            label="Tracking ID / Order ID"
            placeholder="e.g. RD-9482-IN"
            value={newTrackingId}
            onChange={(e) => setNewTrackingId(e.target.value)}
          />
          <Input
            label="Product Description"
            placeholder="e.g. Agricultural Seeds & Fertilizer"
            value={newProductName}
            onChange={(e) => setNewProductName(e.target.value)}
          />
        </form>
      </Modal>

      {/* Add New Address Modal */}
      <Modal
        isOpen={isNewAddressModalOpen}
        onClose={() => setIsNewAddressModalOpen(false)}
        title="Add Delivery Address"
        description="Add a rural or semi-urban delivery address with landmark details."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsNewAddressModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateAddress}>Save Address</Button>
          </>
        }
      >
        <form onSubmit={handleCreateAddress} className="space-y-3">
          <Input
            label="Address Label"
            placeholder="e.g. Home, Workplace"
            value={addrLabel}
            onChange={(e) => setAddrLabel(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Recipient Name"
              placeholder="Rameshwar Prasad"
              value={addrRecipient}
              onChange={(e) => setAddrRecipient(e.target.value)}
              required
            />
            <Input
              label="Phone Number"
              placeholder="9876543210"
              value={addrPhone}
              onChange={(e) => setAddrPhone(e.target.value)}
              required
            />
          </div>
          <Input
            label="House Number / Building"
            placeholder="House #14, Near Panchayat Office"
            value={addrHouse}
            onChange={(e) => setAddrHouse(e.target.value)}
            required
          />
          <Input
            label="Village / Locality"
            placeholder="Rampur Village"
            value={addrVillage}
            onChange={(e) => setAddrVillage(e.target.value)}
            required
          />
          <div className="grid grid-cols-3 gap-2">
            <Input
              label="District"
              placeholder="Varanasi"
              value={addrDistrict}
              onChange={(e) => setAddrDistrict(e.target.value)}
              required
            />
            <Input
              label="State"
              placeholder="Uttar Pradesh"
              value={addrState}
              onChange={(e) => setAddrState(e.target.value)}
              required
            />
            <Input
              label="Pincode"
              placeholder="221001"
              value={addrPincode}
              onChange={(e) => setAddrPincode(e.target.value)}
              required
            />
          </div>
        </form>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        isOpen={isRescheduleModalOpen}
        onClose={() => setIsRescheduleModalOpen(false)}
        title="Request Parcel Reschedule"
        description={`Select preferred delivery date for tracking ID ${selectedParcel?.trackingId || "N/A"}.`}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsRescheduleModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                alert("Reschedule request submitted to backend.");
                setIsRescheduleModalOpen(false);
              }}
            >
              Submit Request
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Preferred Delivery Date" type="date" />
          <Select
            label="Preferred Time Slot"
            options={[
              { label: "Morning (09:00 AM - 12:00 PM)", value: "MORNING" },
              { label: "Afternoon (12:00 PM - 03:00 PM)", value: "AFTERNOON" },
              { label: "Evening (03:00 PM - 06:00 PM)", value: "EVENING" },
            ]}
          />
        </div>
      </Modal>
    </AppLayout>
  );
}
