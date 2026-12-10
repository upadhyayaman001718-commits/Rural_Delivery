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

interface ServiceArea {
  id: string;
  name: string;
  district: string;
}

interface DeliverySlot {
  id: string;
  date: string;
  capacity: number;
  reservedCapacity: number;
  serviceArea: { name: string };
  template: { slotName: string; startTime: string; endTime: string };
}

export default function DeliverySlotsPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [slots, setSlots] = useState<DeliverySlot[]>([]);
  const [serviceAreas, setServiceAreas] = useState<ServiceArea[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // New slot form
  const [serviceAreaId, setServiceAreaId] = useState("");
  const [date, setDate] = useState("");
  const [capacity, setCapacity] = useState("50");
  const [slotName, setSlotName] = useState("Morning Rural Slot");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("13:00");

  useEffect(() => {
    if (!isLoading && (!user || !user.roles?.includes("ADMIN"))) {
      if (!user) router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchSlotsData();
    }
  }, [user]);

  const fetchSlotsData = async () => {
    try {
      setDataLoading(true);
      const [slRes, saRes] = await Promise.all([
        apiFetch<DeliverySlot[] | { data: DeliverySlot[] }>("/delivery-slots").catch(() => []),
        apiFetch<{ serviceAreas: ServiceArea[] } | ServiceArea[]>("/service-areas").catch(() => []),
      ]);

      const slList = Array.isArray(slRes) ? slRes : (slRes as any).data || [];
      const saList = Array.isArray(saRes) ? saRes : (saRes as any).serviceAreas || [];

      setSlots(slList);
      setServiceAreas(saList);
      if (saList.length > 0) {
        setServiceAreaId(saList[0].id);
      }
    } catch (err) {
      console.error("Failed to fetch slots", err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // 1. Create slot template first or use generic template
      const templateRes = await apiFetch<any>("/delivery-slots/templates", {
        method: "POST",
        body: JSON.stringify({ serviceAreaId, slotName, startTime, endTime }),
      }).catch(() => null);

      const templateId = templateRes?.id || templateRes?.data?.id;

      if (!templateId) {
        alert("Failed to create slot template.");
        return;
      }

      // 2. Create active delivery slot
      await apiFetch("/delivery-slots", {
        method: "POST",
        body: JSON.stringify({
          serviceAreaId,
          templateId,
          date,
          capacity: parseInt(capacity) || 50,
        }),
      });

      setDate("");
      fetchSlotsData();
    } catch (err: any) {
      alert(err.message || "Failed to create delivery slot");
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  const columns: Column<DeliverySlot>[] = [
    {
      header: "Service Area",
      accessor: (item) => <span className="font-semibold text-primary">{item.serviceArea?.name || "Rural Sector"}</span>,
    },
    {
      header: "Slot Name & Time",
      accessor: (item) => (
        <div>
          <span className="font-medium text-primary">{item.template?.slotName || "Delivery Window"}</span>
          <span className="text-xs text-muted block">
            {item.template?.startTime} - {item.template?.endTime}
          </span>
        </div>
      ),
    },
    {
      header: "Date",
      accessor: (item) => new Date(item.date).toLocaleDateString(),
    },
    {
      header: "Capacity / Reserved",
      accessor: (item) => (
        <span className="font-mono text-xs">
          {item.reservedCapacity} / {item.capacity} reserved
        </span>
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
      activePath="/delivery-slots"
    >
      <div className="space-y-8 animate-in fade-in duration-300">
        <PageHeader
          title="Delivery Slots Management"
          description="Configure active delivery windows, capacity limits, and time slots for rural customer rescheduling."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1 p-6">
            <h3 className="text-base font-semibold text-primary mb-4">Create Delivery Slot</h3>
            <form onSubmit={handleCreateSlot} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-primary">Service Area</label>
                <select
                  className="w-full mt-1 bg-white border border-border rounded-lg text-sm px-3 py-2"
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
              <div>
                <label className="text-xs font-medium text-primary">Slot Label</label>
                <input
                  className="w-full mt-1 bg-white border border-border rounded-lg text-sm px-3 py-2"
                  value={slotName}
                  onChange={(e) => setSlotName(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-primary">Start Time</label>
                  <input
                    type="time"
                    className="w-full mt-1 bg-white border border-border rounded-lg text-sm px-3 py-2"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-primary">End Time</label>
                  <input
                    type="time"
                    className="w-full mt-1 bg-white border border-border rounded-lg text-sm px-3 py-2"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-primary">Date</label>
                <input
                  type="date"
                  className="w-full mt-1 bg-white border border-border rounded-lg text-sm px-3 py-2"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-xs font-medium text-primary">Capacity</label>
                <input
                  type="number"
                  className="w-full mt-1 bg-white border border-border rounded-lg text-sm px-3 py-2 font-mono"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" size="sm" className="w-full mt-2">
                Create Active Slot
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-2">
            <Table
              data={slots}
              columns={columns}
              keyExtractor={(item) => item.id}
              emptyMessage="No delivery slots configured."
              isLoading={dataLoading}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
