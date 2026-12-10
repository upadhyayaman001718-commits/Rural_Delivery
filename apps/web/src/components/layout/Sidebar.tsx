import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ROLE_NAVIGATIONS, RoleType, MOCK_ROLES, NavItem } from "@/config/navigation";

interface SidebarProps {
  currentRole: RoleType;
  onRoleChange: (role: RoleType) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  activePath?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRole,
  onRoleChange,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  setMobileOpen,
  activePath = "/",
}) => {
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navItems = ROLE_NAVIGATIONS[currentRole];
  const currentRoleObj = MOCK_ROLES.find((r) => r.role === currentRole);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setRoleDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Simple icon renderer
  const renderIcon = (iconName: string) => {
    return (
      <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-forest-dark text-white">
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-white/10">
        {!isCollapsed && (
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-amber flex items-center justify-center text-primary font-bold shadow-sm">
              NX
            </div>
            <div className="flex flex-col truncate">
              <span className="font-semibold text-sm tracking-tight truncate text-white">
                Nexora
              </span>
              <span className="text-[10px] text-emerald-300/80 uppercase tracking-wider">
                Rural Intelligence
              </span>
            </div>
          </div>
        )}
        {isCollapsed && (
          <div className="mx-auto w-9 h-9 rounded-xl bg-amber flex items-center justify-center text-primary font-bold shadow-sm">
            NX
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${isCollapsed ? "rotate-180" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Role Switcher */}
      <div className="p-3 border-b border-white/15 relative" ref={dropdownRef}>
        {!isCollapsed ? (
          <div>
            <span className="text-[10px] uppercase font-semibold text-emerald-300/70 tracking-wider px-2 mb-1 block">
              Active Role View
            </span>
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="w-full flex items-center justify-between bg-white/10 hover:bg-white/15 px-3 py-2.5 rounded-xl transition-all text-left border border-white/10"
            >
              <div className="flex flex-col truncate">
                <span className="text-xs font-semibold text-white truncate">
                  {currentRoleObj?.label}
                </span>
                <span className="text-[10px] text-white/60 truncate">Click to switch role</span>
              </div>
              <svg
                className={`w-4 h-4 text-white/70 transition-transform ${roleDropdownOpen ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {roleDropdownOpen && (
              <div className="absolute left-3 right-3 top-full mt-1.5 bg-forest-dark border border-white/15 rounded-xl shadow-2xl py-1.5 z-50">
                {MOCK_ROLES.map((r) => (
                  <button
                    key={r.role}
                    onClick={() => {
                      onRoleChange(r.role);
                      setRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 text-xs transition-colors flex flex-col hover:bg-white/10 ${
                      currentRole === r.role ? "bg-white/15 border-l-2 border-amber" : ""
                    }`}
                  >
                    <span className="font-semibold text-white">{r.label}</span>
                    <span className="text-[10px] text-white/60 mt-0.5 line-clamp-1">{r.description}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
            className="w-10 h-10 mx-auto flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/15 text-white transition-colors relative"
            title={`Role: ${currentRoleObj?.label}`}
          >
            <span className="text-xs font-bold">{currentRoleObj?.label.charAt(0)}</span>
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {!isCollapsed && (
          <span className="text-[10px] uppercase font-semibold text-emerald-300/70 tracking-wider px-3 mb-2 block">
            Navigation
          </span>
        )}
        {navItems.map((item) => {
          const isActive = activePath === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-amber text-primary font-semibold shadow-sm"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              } ${isCollapsed ? "justify-center px-2" : ""}`}
              title={isCollapsed ? item.title : undefined}
            >
              {renderIcon(item.icon)}
              {!isCollapsed && <span className="truncate">{item.title}</span>}
            </Link>
          );
        })}
      </div>

      {/* Footer Info */}
      {!isCollapsed && (
        <div className="p-4 border-t border-white/10 bg-forest/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-forest-sage text-forest flex items-center justify-center font-bold text-xs">
              AD
            </div>
            <div className="flex flex-col truncate">
              <span className="text-xs font-semibold text-white">Aman Upadhyay</span>
              <span className="text-[10px] text-emerald-300/70 truncate">aman@nexora.in</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-300 ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-primary/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex-1 w-64 max-w-xs flex flex-col bg-forest-dark h-full z-10 shadow-2xl">
            <div className="absolute top-4 right-4">
              <button
                onClick={() => setMobileOpen(false)}
                className="text-white/70 hover:text-white p-1 rounded-lg bg-white/10"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
