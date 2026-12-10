import React from "react";
import { Button } from "../ui/Button";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-white rounded-xl border border-border">
      {icon && <div className="p-4 rounded-full bg-forest-sage text-forest mb-4">{icon}</div>}
      <h3 className="text-lg font-semibold text-primary">{title}</h3>
      <p className="text-sm text-muted max-w-sm mt-1 mb-6">{description}</p>
      {action && (
        <Button onClick={action.onClick} size="sm">
          {action.label}
        </Button>
      )}
    </div>
  );
};
