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

interface Agent {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  vehicleType?: string;
  verificationStatus?: string;
  availabilityStatus?: string;
  serviceAreas?: { name: string }[];
}

export default function AgentsAdminPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [agents, setAgents] = useState<Agent[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // New Agent Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("Password123");
  const [vehicleType, setVehicleType] = useState("Motorcycle");

  useEffect(() => {
    if (!isLoading && (!user || !user.roles?.includes("ADMIN"))) {
      if (!user) router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchAgents();
    }
  }, [user]);

  const fetchAgents = async () => {
    try {
      setDataLoading(true);
      const res = await apiFetch<{ agents: Agent[] } | Agent[]>("/agents");
      const list = Array.isArray(res) ? res : (res as any).agents || [];
      setAgents(list);
    } catch (err) {
      console.error("Failed to fetch agents", err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/agents", {
        method: "POST",
        body: JSON.stringify({
          name,
          email: email || undefined,
          phone: phone || undefined,
          password,
          vehicleType,
        }),
      });
      setIsModalOpen(false);
      setName("");
      setEmail("");
      setPhone("");
      fetchAgents();
    } catch (err: any) {
      alert(err.message || "Failed to onboard delivery agent");
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  const columns: Column<Agent>[] = [
    {
      header: "Agent Name",
      accessor: (item) => <span className="font-semibold text-primary">{item.name}</span>,
    },
    {
      header: "Contact",
      accessor: (item) => (
        <div>
          <span className="text-xs text-primary block">{item.email || "No email"}</span>
          <span className="text-xs text-muted font-mono">{item.phone || "No phone"}</span>
        </div>
      ),
    },
    {
      header: "Vehicle",
      accessor: (item) => item.vehicleType || "Standard",
    },
    {
      header: "Status",
      accessor: (item) => (
        <Badge variant={item.verificationStatus === "VERIFIED" ? "success" : "warning"}>
          {item.verificationStatus || "PENDING"}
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
      activePath="/agents"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="Delivery Agent Management"
          description="Onboard and manage delivery agents, vehicle profiles, and sector verification."
          actions={
            <Button size="sm" onClick={() => setIsModalOpen(true)}>
              + Onboard New Agent
            </Button>
          }
        />

        <Table
          data={agents}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage="No delivery agents found."
          isLoading={dataLoading}
        />
      </div>

      {/* Onboard Agent Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Onboard New Delivery Agent"
        description="Create credentials and profile for a rural delivery agent."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateAgent}>Onboard Agent</Button>
          </>
        }
      >
        <form onSubmit={handleCreateAgent} className="space-y-4">
          <Input
            label="Agent Full Name"
            placeholder="Suresh Kumar"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Email Address"
            placeholder="suresh@ruraldak.in"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Phone Number"
            placeholder="9876543210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            label="Initial Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            label="Vehicle Type"
            placeholder="Motorcycle / Bicycle / E-Rickshaw"
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
          />
        </form>
      </Modal>
    </AppLayout>
  );
}
