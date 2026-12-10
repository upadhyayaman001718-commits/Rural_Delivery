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

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  readAt?: string | null;
  createdAt: string;
}

export default function NotificationsPage() {
  const { user, currentRole, setCurrentRole, isLoading } = useAuth();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      setDataLoading(true);
      const res = await apiFetch<NotificationItem[]>("notifications").catch(() => []);
      setNotifications(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    } finally {
      setDataLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await apiFetch(`notifications/${id}/read`, { method: "PATCH" });
      fetchNotifications();
    } catch (err: any) {
      alert(err.message || "Failed to mark notification as read");
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-warm flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  const columns: Column<NotificationItem>[] = [
    {
      header: "Status",
      accessor: (item) => (
        <span
          className={`w-2.5 h-2.5 rounded-full inline-block ${
            item.readAt ? "bg-muted/40" : "bg-amber"
          }`}
          title={item.readAt ? "Read" : "Unread"}
        />
      ),
    },
    {
      header: "Notification",
      accessor: (item) => (
        <div>
          <p className="text-sm font-semibold text-primary">{item.title}</p>
          <p className="text-xs text-muted mt-0.5">{item.message}</p>
        </div>
      ),
    },
    {
      header: "Type",
      accessor: (item) => <Badge variant="forest">{item.type}</Badge>,
    },
    {
      header: "Time",
      accessor: (item) => new Date(item.createdAt).toLocaleString(),
      className: "text-muted text-xs",
    },
    {
      header: "Action",
      accessor: (item) =>
        !item.readAt ? (
          <button
            onClick={() => markAsRead(item.id)}
            className="text-xs font-medium text-forest hover:underline"
          >
            Mark as read
          </button>
        ) : (
          <span className="text-xs text-muted">Read</span>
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
      activePath="/notifications"
    >
      <div className="space-y-6 animate-in fade-in duration-300">
        <PageHeader
          title="Notifications"
          description="Stay updated with delivery status changes, collection alerts, and schedule updates."
          actions={
            unreadCount > 0 ? (
              <Badge variant="amber">{unreadCount} Unread Notifications</Badge>
            ) : (
              <Badge variant="success">All caught up</Badge>
            )
          }
        />

        <Table
          data={notifications}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage="No notifications found."
          isLoading={dataLoading}
        />
      </div>
    </AppLayout>
  );
}
