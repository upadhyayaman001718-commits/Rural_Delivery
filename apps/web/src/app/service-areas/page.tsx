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
  state: string;
  pincodePrefix?: string | null;

}

export default function ServiceAreasPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [serviceAreas, setServiceAreas] = useState<ServiceArea[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // New Service Area Form
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  const [state, setState] = useState("");
  const [pincodePrefix, setPincodePrefix] = useState("");

  useEffect(() => {
    if (!isLoading && (!user || !user.roles?.includes("ADMIN"))) {
      if (!user) router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchServiceAreas();
    }
  }, [user]);

  const fetchServiceAreas = async () => {
    try {
      setDataLoading(true);
      const res = await apiFetch<{ serviceAreas: ServiceArea[] } | ServiceArea[]>("/service-areas");
      const list = Array.isArray(res) ? res : (res as any).serviceAreas || [];
      setServiceAreas(list);
    } catch (err) {
      console.error("Failed to fetch service areas", err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/service-areas", {
        method: "POST",
        body: JSON.stringify({ name, district, state, pincodePrefix: pincodePrefix || undefined }),
      });
      setName("");
      setDistrict("");
      setState("");
      setPincodePrefix("");
      fetchServiceAreas();
    } catch (err: any) {
      alert(err.message || "Failed to create service area");
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  const columns: Column<ServiceArea>[] = [
    {
      header: "Service Area Name",
      accessor: (item) => <span className="font-semibold text-primary">{item.name}</span>,
    },
    {
      header: "District",
      accessor: "district",
    },
    {
      header: "State",
      accessor: "state",
    },
    {
      header: "Pincode Prefix",
      accessor: (item) => <span className="font-mono">{item.pincodePrefix || "N/A"}</span>,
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
      activePath="/service-areas"
    >
      <div className="space-y-8 animate-in fade-in duration-300">
        <PageHeader
          title="Service Area Management"
          description="Configure rural districts, coverage zones, and pincode prefix mappings for last-mile routing."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1 p-6">
            <h3 className="text-base font-semibold text-primary mb-4">Create New Service Area</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-primary">Area Name</label>
                <input
                  className="w-full mt-1 bg-white border border-border rounded-lg text-sm px-3 py-2"
                  placeholder="e.g. Rampur Rural Sector"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-xs font-medium text-primary">District</label>
                <input
                  className="w-full mt-1 bg-white border border-border rounded-lg text-sm px-3 py-2"
                  placeholder="Varanasi"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-xs font-medium text-primary">State</label>
                <input
                  className="w-full mt-1 bg-white border border-border rounded-lg text-sm px-3 py-2"
                  placeholder="Uttar Pradesh"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-xs font-medium text-primary">Pincode Prefix (Optional)</label>
                <input
                  className="w-full mt-1 bg-white border border-border rounded-lg text-sm px-3 py-2 font-mono"
                  placeholder="221"
                  value={pincodePrefix}
                  onChange={(e) => setPincodePrefix(e.target.value)}
                />
              </div>
              <Button type="submit" size="sm" className="w-full mt-2">
                Create Service Area
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-2">
            <Table
              data={serviceAreas}
              columns={columns}
              keyExtractor={(item) => item.id}
              emptyMessage="No service areas found."
              isLoading={dataLoading}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
