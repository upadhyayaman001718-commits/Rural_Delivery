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
  owner: { name: string; phone?: string };
}

interface ServiceArea {
  id: string;
  name: string;
  district: string;
}

interface User {
  id: string;
  name: string;
}

export default function CollectionPointsAdminPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [points, setPoints] = useState<CollectionPoint[]>([]);
  const [serviceAreas, setServiceAreas] = useState<ServiceArea[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // New Collection Point Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [shopName, setShopName] = useState("");
  const [ownerUserId, setOwnerUserId] = useState("");
  const [serviceAreaId, setServiceAreaId] = useState("");
  const [houseNumber, setHouseNumber] = useState("Shop #1");
  const [village, setVillage] = useState("");
  const [district, setDistrict] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [operatingHours, setOperatingHours] = useState("09:00 AM - 07:00 PM");
  const [holdingCapacity, setHoldingCapacity] = useState("30");

  useEffect(() => {
    if (!isLoading && (!user || !user.roles?.includes("ADMIN"))) {
      if (!user) router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchAdminData();
    }
  }, [user]);

  const fetchAdminData = async () => {
    try {
      setDataLoading(true);
      const [cpRes, saRes] = await Promise.all([
        apiFetch<CollectionPoint[] | { data: CollectionPoint[] }>("/collection-points").catch(() => []),
        apiFetch<{ serviceAreas: ServiceArea[] } | ServiceArea[]>("/service-areas").catch(() => []),
      ]);

      const cpList = Array.isArray(cpRes) ? cpRes : (cpRes as any).data || [];
      const saList = Array.isArray(saRes) ? saRes : (saRes as any).serviceAreas || [];

      setPoints(cpList);
      setServiceAreas(saList);
      if (saList.length > 0) setServiceAreaId(saList[0].id);
      if (user) {
        setOwnerUserId(user.id);
      }
    } catch (err) {
      console.error("Failed to load collection points admin data", err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleCreatePoint = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/collection-points", {
        method: "POST",
        body: JSON.stringify({
          shopName,
          ownerUserId: ownerUserId || user?.id,
          serviceAreaId,
          houseNumber,
          village,
          district,
          state,
          pincode,
          contactPhone,
          operatingHours,
          holdingCapacity: parseInt(holdingCapacity) || 30,
        }),
      });
      setIsModalOpen(false);
      setShopName("");
      setVillage("");
      setDistrict("");
      setState("");
      setPincode("");
      setContactPhone("");
      fetchAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to create collection point");
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  const columns: Column<CollectionPoint>[] = [
    {
      header: "Hub / Shop Name",
      accessor: (item) => <span className="font-semibold text-primary">{item.shopName}</span>,
    },
    {
      header: "Location",
      accessor: (item) => (
        <span className="text-xs text-muted">
          {item.village}, {item.district}, {item.state} - {item.pincode}
        </span>
      ),
    },
    {
      header: "Partner Owner",
      accessor: (item) => item.owner?.name || "Assigned Partner",
    },
    {
      header: "Capacity",
      accessor: (item) => <span className="font-mono text-xs">{item.holdingCapacity} parcels</span>,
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
      activePath="/collection-points"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="Collection Point Hubs"
          description="Configure rural collection partner stores and holding hubs for last-mile customer pickups."
          actions={
            <Button size="sm" onClick={() => setIsModalOpen(true)}>
              + Add Collection Hub
            </Button>
          }
        />

        <Table
          data={points}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage="No collection points configured."
          isLoading={dataLoading}
        />
      </div>

      {/* Create Collection Point Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Rural Collection Hub"
        description="Register a local partner shop or rural hub for parcel holding."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreatePoint}>Save Collection Hub</Button>
          </>
        }
      >
        <form onSubmit={handleCreatePoint} className="space-y-3">
          <Input
            label="Shop / Hub Name"
            placeholder="Gupta General Store"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            required
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-primary">Service Area</label>
            <select
              className="w-full bg-white border border-border rounded-lg text-sm text-primary px-3 py-2.5"
              value={serviceAreaId}
              onChange={(e) => setServiceAreaId(e.target.value)}
            >
              {serviceAreas.map((sa) => (
                <option key={sa.id} value={sa.id}>
                  {sa.name} ({sa.district})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Village / Locality"
              placeholder="Rampur Village"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              required
            />
            <Input
              label="Contact Phone"
              placeholder="9876543210"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              required
            />
          </div>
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
            label="Operating Hours"
            placeholder="09:00 AM - 07:00 PM"
            value={operatingHours}
            onChange={(e) => setOperatingHours(e.target.value)}
            required
          />
          <Input
            label="Holding Capacity"
            type="number"
            placeholder="30"
            value={holdingCapacity}
            onChange={(e) => setHoldingCapacity(e.target.value)}
            required
          />
        </form>
      </Modal>
    </AppLayout>
  );
}
