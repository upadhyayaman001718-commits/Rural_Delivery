"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, RoleType } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { apiFetch } from "@/lib/api";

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
  landmark?: string;
  directions?: string;
}

export default function AddressesPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  // Form states
  const [label, setLabel] = useState("Home");
  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [village, setVillage] = useState("");
  const [district, setDistrict] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [landmark, setLandmark] = useState("");
  const [directions, setDirections] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchAddresses();
    }
  }, [user]);

  const fetchAddresses = async () => {
    try {
      setDataLoading(true);
      const res = await apiFetch<{ addresses: Address[] } | Address[]>("/addresses").catch(() => []);
      const list = Array.isArray(res) ? res : (res as any).addresses || [];
      setAddresses(list);
    } catch (err) {
      console.error("Failed to fetch addresses", err);
    } finally {
      setDataLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingAddress(null);
    setLabel("Home");
    setRecipientName(user?.name || "");
    setPhone("");
    setHouseNumber("");
    setVillage("");
    setDistrict("");
    setState("");
    setPincode("");
    setLandmark("");
    setDirections("");
    setIsDefault(addresses.length === 0);
    setIsModalOpen(true);
  };

  const openEditModal = (addr: Address) => {
    setEditingAddress(addr);
    setLabel(addr.label || "Home");
    setRecipientName(addr.recipientName);
    setPhone(addr.phone);
    setHouseNumber(addr.houseNumber);
    setVillage(addr.village);
    setDistrict(addr.district);
    setState(addr.state);
    setPincode(addr.pincode);
    setLandmark(addr.landmark || "");
    setDirections(addr.directions || "");
    setIsDefault(addr.isDefault);
    setIsModalOpen(true);
  };

  const handleSaveAddress = async () => {
    try {
      const payload = {
        label,
        recipientName,
        phone,
        houseNumber,
        village,
        district,
        state,
        pincode,
        landmark: landmark || undefined,
        directions: directions || undefined,
        isDefault,
      };

      if (editingAddress) {
        await apiFetch(`/addresses/${editingAddress.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/addresses", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setIsModalOpen(false);
      fetchAddresses();
    } catch (err: any) {
      alert(err.message || "Failed to save address");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!confirm("Are you sure you want to delete this delivery address?")) return;
    try {
      await apiFetch(`/addresses/${id}`, { method: "DELETE" });
      fetchAddresses();
    } catch (err: any) {
      alert(err.message || "Failed to delete address");
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <AppLayout
      currentRole={currentRole}
      onRoleChange={setCurrentRole}
      isCollapsed={isCollapsed}
      onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
      mobileOpen={mobileOpen}
      setMobileOpen={setMobileOpen}
      activePath="/addresses"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="My Addresses"
          description="Manage your rural delivery locations, villages, and landmark instructions."
          actions={
            <Button size="sm" onClick={openCreateModal}>
              + Add Address
            </Button>
          }
        />

        {dataLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 bg-white rounded-xl animate-pulse border border-border" />
            ))}
          </div>
        ) : addresses.length === 0 ? (
          <Card className="p-12 text-center bg-white">
            <h3 className="text-lg font-semibold text-primary">No addresses saved</h3>
            <p className="text-sm text-muted mt-1 mb-6">Add a delivery address to receive parcels in your village.</p>
            <Button onClick={openCreateModal} size="sm">
              Add Your First Address
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {addresses.map((addr) => (
              <Card key={addr.id} className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-forest bg-forest-sage px-2.5 py-1 rounded">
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
                  {addr.landmark && (
                    <p className="text-xs text-forest mt-1.5 font-medium">Landmark: {addr.landmark}</p>
                  )}
                  <p className="text-xs text-muted mt-2">Phone: {addr.phone}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-border flex items-center justify-end gap-3">
                  <button
                    onClick={() => openEditModal(addr)}
                    className="text-xs font-medium text-forest hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Address Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAddress ? "Edit Delivery Address" : "Add Delivery Address"}
        description="Provide accurate village and landmark details for last-mile delivery."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAddress}>Save Address</Button>
          </>
        }
      >
        <form onSubmit={(e) => { e.preventDefault();
        handleSaveAddress();
        }}
         className="space-y-3">
          <Input
            label="Address Label"
            placeholder="Home, Workplace, Farmhouse"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Recipient Name"
              placeholder="Rameshwar Prasad"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              required
            />
            <Input
              label="Phone Number"
              placeholder="9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <Input
            label="House Number / Building"
            placeholder="House #14"
            value={houseNumber}
            onChange={(e) => setHouseNumber(e.target.value)}
            required
          />
          <Input
            label="Village / Locality"
            placeholder="Rampur Village"
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            required
          />
          <div className="grid grid-cols-3 gap-2">
            <Input
              label="District"
              placeholder="Varanasi"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              required
            />
            <Input
              label="State"
              placeholder="Uttar Pradesh"
              value={state}
              onChange={(e) => setState(e.target.value)}
              required
            />
            <Input
              label="Pincode"
              placeholder="221001"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              required
            />
          </div>
          <Input
            label="Landmark (Optional)"
            placeholder="Near Panchayat Office"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
          />
          <Input
            label="Delivery Directions (Optional)"
            placeholder="Take the right turn after the village well"
            value={directions}
            onChange={(e) => setDirections(e.target.value)}
          />
          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isDefault"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="rounded border-border text-forest focus:ring-forest"
            />
            <label htmlFor="isDefault" className="text-xs font-medium text-primary cursor-pointer">
              Set as default delivery address
            </label>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
