"use client";

import { useAuth } from "@/context/AuthContext";
import CustomerDashboard from "@/components/dashboard/CustomerDashboard";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";
import { AgentDashboard } from "@/components/dashboard/AgentDashboard";
import { CollectionPartnerDashboard } from "@/components/dashboard/CollectionPartnerDashboard";

export default function DashboardPage() {
  const { currentRole, user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading Nexora...</div>;
  }

  if (!user) {
    return null;
  }

  switch (currentRole) {
    case "ADMIN":
      return <AdminDashboard />;

    case "DELIVERY_AGENT":
      return <AgentDashboard />;

    case "COLLECTION_PARTNER":
      return <CollectionPartnerDashboard />;

    default:
      return <CustomerDashboard />;
  }
}