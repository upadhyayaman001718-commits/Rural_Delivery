"use client";

import { Input } from "@/components/ui/Input";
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
import { apiFetch } from "@/lib/api";

interface Assignment {
  id: string;
  status: string;
  parcel: { trackingId?: string; platform: string; productName?: string };
  agent: { name: string; phone?: string };
  deliverySlot?: { date: string; template: { slotName: string } };
}

interface Parcel {
  id: string;
  trackingId?: string;
  platform: string;
  productName?: string;
}

interface Agent {
  id: string;
  name: string;
}

export default function AssignmentsAdminPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [parcelId, setParcelId] = useState("");
  const [agentId, setAgentId] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!isLoading && (!user || !user.roles?.includes("ADMIN"))) {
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
      const [asRes, pcRes, agRes] = await Promise.all([
        apiFetch<Assignment[] | { data: Assignment[] }>("/delivery-assignments").catch(() => []),
        apiFetch<{ parcels: Parcel[] } | Parcel[]>("/parcels").catch(() => []),
        apiFetch<{ agents: Agent[] } | Agent[]>("/agents").catch(() => []),
      ]);

      const asList = Array.isArray(asRes) ? asRes : (asRes as any).data || [];
      const pcList = Array.isArray(pcRes) ? pcRes : (pcRes as any).parcels || [];
      const agList = Array.isArray(agRes) ? agRes : (agRes as any).agents || [];

      setAssignments(asList);
      setParcels(pcList);
      setAgents(agList);

      if (pcList.length > 0) setParcelId(pcList[0].id);
      if (agList.length > 0) setAgentId(agList[0].id);
    } catch (err) {
      console.error("Failed to load admin assignments data", err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parcelId || !agentId) {
      alert("Please select both a parcel and an agent.");
      return;
    }

    try {
      await apiFetch("/delivery-assignments", {
        method: "POST",
        body: JSON.stringify({ parcelId, agentId, notes: notes || undefined }),
      });
      setIsModalOpen(false);
      setNotes("");
      fetchData();
    } catch (err: any) {
      alert(err.message || "Failed to create delivery assignment");
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  const columns: Column<Assignment>[] = [
    {
      header: "Parcel / Platform",
      accessor: (item) => (
        <div>
          <span className="font-semibold text-primary">{item.parcel?.platform || "Shipment"}</span>
          <span className="text-xs text-muted block font-mono">{item.parcel?.trackingId || item.parcel?.productName}</span>
        </div>
      ),
    },
    {
      header: "Assigned Delivery Agent",
      accessor: (item) => <span className="font-medium text-primary">{item.agent?.name || "Agent"}</span>,
    },
    {
      header: "Status",
      accessor: (item) => (
        <Badge
          variant={
            item.status === "COMPLETED"
              ? "success"
              : item.status === "ACCEPTED"
              ? "info"
              : "warning"
          }
        >
          {item.status}
        </Badge>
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
      activePath="/assignments"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="Delivery Assignment Management"
          description="Assign inbound parcels to local delivery agents for last-mile execution."
          actions={
            <Button size="sm" onClick={() => setIsModalOpen(true)}>
              + Create Assignment
            </Button>
          }
        />

        <Table
          data={assignments}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage="No delivery assignments created."
          isLoading={dataLoading}
        />
      </div>

      {/* Create Assignment Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Assign Parcel to Delivery Agent"
        description="Select an inbound parcel and dispatch it to an active rural agent."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateAssignment}>Dispatch Assignment</Button>
          </>
        }
      >
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-primary">Select Parcel</label>
            <select
              className="w-full bg-white border border-border rounded-lg text-sm text-primary px-3 py-2.5"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
            >
              {parcels.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.platform} — {p.trackingId || p.productName || p.id}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-primary">Select Delivery Agent</label>
            <select
              className="w-full bg-white border border-border rounded-lg text-sm text-primary px-3 py-2.5"
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
            >
              {agents.map((ag) => (
                <option key={ag.id} value={ag.id}>
                  {ag.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Dispatch Notes (Optional)"
            placeholder="Priority rural delivery"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </form>
      </Modal>
    </AppLayout>
  );
}
