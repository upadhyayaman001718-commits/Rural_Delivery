
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

import CustomerDashboard from "@/components/dashboard/CustomerDashboard";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";
import { AgentDashboard } from "@/components/dashboard/AgentDashboard";
import { CollectionPartnerDashboard } from "@/components/dashboard/CollectionPartnerDashboard";

export default function DashboardPage() {
  const { currentRole, user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8F5]">
        <p className="text-gray-600">Loading Nexora...</p>
      </div>
    );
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
