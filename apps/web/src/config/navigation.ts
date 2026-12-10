export interface NavItem {
  title: string;
  href: string;
  icon: string;
  badge?: string;
}

export type RoleType = "CUSTOMER" | "DELIVERY_AGENT" | "COLLECTION_PARTNER" | "ADMIN";

export const ROLE_NAVIGATIONS: Record<RoleType, NavItem[]> = {
  CUSTOMER: [
    { title: "Overview", href: "/", icon: "Home" },
    { title: "My Parcels", href: "/parcels", icon: "Package" },
    { title: "My Addresses", href: "/addresses", icon: "MapPin" },
    { title: "Delivery Availability", href: "/availability", icon: "Calendar" },
    { title: "Reschedule Requests", href: "/reschedules", icon: "Clock" },
    { title: "Collection Points", href: "/collection-points", icon: "BuildingStorefront" },
    { title: "Notifications", href: "/notifications", icon: "Bell" },
  ],
  DELIVERY_AGENT: [
    { title: "Overview", href: "/", icon: "Home" },
    { title: "My Assignments", href: "/assignments", icon: "ClipboardDocumentList" },
    { title: "Delivery Tasks", href: "/delivery-tasks", icon: "Truck" },
    { title: "Availability", href: "/agent-availability", icon: "CheckCircle" },
    { title: "Notifications", href: "/notifications", icon: "Bell" },
    { title: "Profile", href: "/profile", icon: "User" },
  ],
  COLLECTION_PARTNER: [
    { title: "Overview", href: "/", icon: "Home" },
    { title: "Collection Point", href: "/collection-point", icon: "BuildingStorefront" },
    { title: "Collection Requests", href: "/collection-requests", icon: "InboxStack" },
    { title: "Parcel Handover", href: "/parcel-handover", icon: "CheckBadge" },
    { title: "Notifications", href: "/notifications", icon: "Bell" },
    { title: "Profile", href: "/profile", icon: "User" },
  ],
  ADMIN: [
    { title: "Overview", href: "/", icon: "Home" },
    { title: "Service Areas", href: "/service-areas", icon: "Map" },
    { title: "Delivery Slots", href: "/delivery-slots", icon: "CalendarDays" },
    { title: "Parcels", href: "/parcels", icon: "Package" },
    { title: "Agents", href: "/agents", icon: "Users" },
    { title: "Assignments", href: "/assignments", icon: "ClipboardDocumentList" },
    { title: "Reschedule Requests", href: "/reschedules", icon: "Clock" },
    { title: "Collection Points", href: "/collection-points", icon: "BuildingStorefront" },
    { title: "Notifications", href: "/notifications", icon: "Bell" },
    { title: "Audit Logs", href: "/audit-logs", icon: "ShieldCheck" },
  ],
};

export const MOCK_ROLES: { role: RoleType; label: string; description: string }[] = [
  { role: "CUSTOMER", label: "Customer", description: "Manage parcels, delivery addresses, and reschedule requests." },
  { role: "DELIVERY_AGENT", label: "Delivery Agent", description: "View daily assignments, schedules, and complete deliveries." },
  { role: "COLLECTION_PARTNER", label: "Collection Partner", description: "Handle local parcel drop-offs and rural collection hub requests." },
  { role: "ADMIN", label: "Platform Admin", description: "Configure service areas, agents, time slots, and system audit logs." },
];
