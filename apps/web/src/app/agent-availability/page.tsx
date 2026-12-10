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

interface ServiceArea {
  id: string;
  name: string;
  district: string;
  state: string;
}

interface AgentAvailabilityRecord {
  id: string;
  status: string;
  startAt: string;
  endAt: string;
  serviceArea: { name: string; district: string };
}

export default function AgentAvailabilityPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [records, setRecords] = useState<AgentAvailabilityRecord[]>([]);
  const [serviceAreas, setServiceAreas] = useState<ServiceArea[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [serviceAreaId, setServiceAreaId] = useState("");
  const [status, setStatus] = useState("ONLINE");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");

  useEffect(() => {
    if (!isLoading && (!user || !user.roles?.includes("DELIVERY_AGENT"))) {
      if (!user) router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      setDataLoading(true);
      const [recRes, saRes] = await Promise.all([
        apiFetch<AgentAvailabilityRecord[] | { data: AgentAvailabilityRecord[] }>("/agent-availability").catch(() => []),
        apiFetch<{ serviceAreas: ServiceArea[] } | ServiceArea[]>("/service-areas").catch(() => []),
      ]);

      const recList = Array.isArray(recRes) ? recRes : (recRes as any).data || [];
      const saList = Array.isArray(saRes) ? saRes : (saRes as any).serviceAreas || [];

      setRecords(recList);
      setServiceAreas(saList);
      if (saList.length > 0) {
        setServiceAreaId(saList[0].id);
      }
    } catch (err) {
      console.error("Failed to fetch agent availability", err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceAreaId || !startAt || !endAt) {
      alert("Please fill in all required availability fields.");
      return;
    }

    try {
      await apiFetch("/agent-availability", {
        method: "POST",
        body: JSON.stringify({
          serviceAreaId,
          status,
          startAt: new Date(startAt).toISOString(),
          endAt: new Date(endAt).toISOString(),
        }),
      });
      setIsModalOpen(false);
      setStartAt("");
      setEndAt("");
      fetchData();
    } catch (err: any) {
      alert(err.message || "Failed to set availability");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this availability window?")) return;
    try {
      await apiFetch(`/agent-availability/${id}`, { method: "DELETE" });
      fetchData();
    } catch (err: any) {
      alert(err.message || "Failed to delete availability record");
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  const columns: Column<AgentAvailabilityRecord>[] = [
    {
      header: "Service Area",
      accessor: (item) => (
        <div>
          <span className="font-semibold text-primary">{item.serviceArea?.name || "Rural Sector"}</span>
          <span className="text-xs text-muted block">{item.serviceArea?.district}</span>
        </div>
      ),
    },
    {
      header: "Status",
      accessor: (item) => <Badge variant={item.status === "ONLINE" ? "success" : "warning"}>{item.status}</Badge>,
    },
    {
      header: "Start Time",
      accessor: (item) => new Date(item.startAt).toLocaleString(),
      className: "text-muted text-xs",
    },
    {
      header: "End Time",
      accessor: (item) => new Date(item.endAt).toLocaleString(),
      className: "text-muted text-xs",
    },
    {
      header: "Action",
      accessor: (item) => (
        <button
          onClick={() => handleDelete(item.id)}
          className="text-xs font-medium text-red-600 hover:underline"
        >
          Remove
        </button>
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
      activePath="/agent-availability"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="Agent Availability Schedule"
          description="Manage your active service hours and availability shifts across rural delivery sectors."
          actions={
            <Button size="sm" onClick={() => setIsModalOpen(true)}>
              + Add Availability Window
            </Button>
          }
        />

        <Table
          data={records}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage="No availability records found. Click '+ Add Availability Window' to schedule your shift."
          isLoading={dataLoading}
        />
      </div>

      {/* Add Availability Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Set Agent Availability"
        description="Schedule your working shift and operational status for a service area."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Save Availability</Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-primary">Service Area</label>
            <select
              className="w-full bg-white border border-border rounded-lg text-sm text-primary px-3 py-2.5"
              value={serviceAreaId}
              onChange={(e) => setServiceAreaId(e.target.value)}
            >
              {serviceAreas.map((sa) => (
                <option key={sa.id} value={sa.id}>
                  {sa.name} ({sa.district}, {sa.state})
                </option>
              ))}
            </select>
          </div>

          <Select
            label="Status"
            options={[
              { label: "Online & Ready", value: "ONLINE" },
              { label: "Busy / On Route", value: "BUSY" },
              { label: "Offline", value: "OFFLINE" },
            ]}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />

          <Input
            label="Start Time & Date"
            type="datetime-local"
            value={startAt}
            onChange={(e) => setStartAt(e.target.value)}
            required
          />

          <Input
            label="End Time & Date"
            type="datetime-local"
            value={endAt}
            onChange={(e) => setEndAt(e.target.value)}
            required
          />
        </form>
      </Modal>
    </AppLayout>
  );
}
