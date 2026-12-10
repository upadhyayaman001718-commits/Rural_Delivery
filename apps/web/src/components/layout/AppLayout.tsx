import React from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { RoleType } from "@/config/navigation";
import { useAuth } from "@/context/AuthContext";

interface AppLayoutProps {
  currentRole: RoleType;
  onRoleChange: (role: RoleType) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  activePath?: string;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  currentRole,
  onRoleChange,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  setMobileOpen,
  activePath = "/",
  children,
}) => {
  const{logout} = useAuth();
  
  return (
    <div className="min-h-screen bg-warm flex flex-col overflow-x-hidden">
      <Sidebar
        currentRole={currentRole}
        onRoleChange={onRoleChange}
        isCollapsed={isCollapsed}
        onToggleCollapse={onToggleCollapse}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        activePath={activePath}
      />
      <Topbar
        currentRole={currentRole}
        onRoleChange={onRoleChange}
        onOpenMobileSidebar={() => setMobileOpen(true)}
        isCollapsed={isCollapsed}
        onLogout = {logout}
      />
      <main
        className={`flex-1 transition-all duration-300 pt-24 pb-12 px-4 sm:px-6 md:px-8 w-full max-w-full ${
          isCollapsed ? "lg:pl-28" : "lg:pl-72"
        }`}
      >
        <div className="w-full max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
};
