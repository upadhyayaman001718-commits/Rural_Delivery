import React from "react";
import { Button } from "../ui/Button";

export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  breadcrumbs?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  actions,
  breadcrumbs,
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
      <div className="space-y-1 min-w-0 flex-1">
        {breadcrumbs && <div className="mb-2 truncate">{breadcrumbs}</div>}
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-primary tracking-tight truncate">{title}</h1>
        {description && <p className="text-xs sm:text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
};
