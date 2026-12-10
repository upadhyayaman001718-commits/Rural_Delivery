import React from "react";
import { Card } from "../ui/Card";

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: {
    value: string;
    isPositive: boolean;
  };
  icon?: React.ReactNode;
  description?: string;
  accentColor?: "forest" | "amber" | "emerald" | "blue";
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  icon,
  description,
  accentColor = "forest",
}) => {
  const accents = {
    forest: "bg-forest-sage text-forest",
    amber: "bg-amber/15 text-amber-800",
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
  };

  return (
    <Card className="relative overflow-hidden w-full">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted truncate pr-2">{title}</span>
        {icon && <div className={`p-2.5 rounded-xl shrink-0 ${accents[accentColor]}`}>{icon}</div>}
      </div>
      <div className="mt-4 flex items-baseline justify-between flex-wrap gap-2">
        <div className="text-2xl md:text-3xl font-bold text-primary tracking-tight truncate">{value}</div>
        {change && (
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0 ${
              change.isPositive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
            }`}
          >
            {change.isPositive ? "↑" : "↓"} {change.value}
          </span>
        )}
      </div>
      {description && <p className="text-xs text-muted mt-2 truncate">{description}</p>}
    </Card>
  );
};
