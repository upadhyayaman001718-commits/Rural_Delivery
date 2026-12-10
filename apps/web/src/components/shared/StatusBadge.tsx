import React from "react";
import { Badge, BadgeProps } from "../ui/Badge";

export type DeliveryStatus =
  | "PENDING"
  | "DISPATCHED"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "RESCHEDULED"
  | "COLLECTED"
  | "ACTIVE"
  | "INACTIVE"
  | "ONLINE"
  | "OFFLINE"
  | "CREATED"
  | "IMPORT_SYNCED"
  | "HUB_RECEIVED"
  | "SORTED"
  | "FAILED_ATTEMPT"
  | "RETURNED"
  | "CANCELLED";

interface StatusBadgeProps {
  status: DeliveryStatus | string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = "" }) => {
  const formatStatus = (s: string) => {
    return s
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/^\w/, (c) => c.toUpperCase());
  };

  const getVariant = (s: string): BadgeProps["variant"] => {
    switch (s.toUpperCase()) {
      case "DELIVERED":
      case "ACTIVE":
      case "ONLINE":
      case "COLLECTED":
        return "success";
      case "OUT_FOR_DELIVERY":
      case "IN_TRANSIT":
      case "DISPATCHED":
      case "IMPORT_SYNCED":
      case "HUB_RECEIVED":
      case "SORTED":
        return "info";
      case "PENDING":
      case "RESCHEDULED":
      case "CREATED":
        return "warning";
      case "FAILED":
      case "FAILED_ATTEMPT":
      case "RETURNED":
      case "CANCELLED":
      case "INACTIVE":
      case "OFFLINE":
        return "danger";
      default:
        return "neutral";
    }
  };

  return (
    <Badge variant={getVariant(status)} dot className={className}>
      {formatStatus(status)}
    </Badge>
  );
};
