import React, { useState, useRef, useEffect } from "react";
import { RoleType, MOCK_ROLES } from "@/config/navigation";

interface TopbarProps {
  currentRole: RoleType;
  onRoleChange: (role: RoleType) => void;
  onOpenMobileSidebar: () => void;
  isCollapsed: boolean;
  onLogout: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  currentRole,
  onRoleChange,
  onOpenMobileSidebar,
  isCollapsed,
  onLogout,
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const currentRoleObj = MOCK_ROLES.find((r) => r.role === currentRole);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const notifications = [
    { id: 1, title: "New parcel assigned", time: "10 mins ago", unread: true },
    { id: 2, title: "Collection point updated", time: "1 hour ago", unread: true },
    { id: 3, title: "Route optimized for Ward 4", time: "3 hours ago", unread: false },
  ];

  return (
    <header
      className={`fixed top-0 right-0 z-20 h-16 bg-white/80 backdrop-blur-md border-b border-border transition-all duration-300 left-0 ${
        isCollapsed ? "lg:left-20" : "lg:left-64"
      }`}
    >
      <div className="flex items-center justify-between h-full px-4 md:px-8">
        {/* Left Side: Mobile Menu & Breadcrumb/Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 rounded-lg text-muted hover:text-primary hover:bg-warm transition-colors"
            aria-label="Open mobile menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider hidden sm:inline">
              Portal /
            </span>
            <span className="text-sm font-bold text-primary px-2.5 py-1 bg-forest-sage text-forest rounded-lg">
              {currentRoleObj?.label} Dashboard
            </span>
          </div>
        </div>

        {/* Right Side: Search, Notifications, Profile */}
        <div className="flex items-center gap-3">
          {/* Search Trigger */}
          <div className="hidden md:flex items-center bg-warm border border-border rounded-xl px-3 py-1.5 w-64 text-sm text-muted">
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span>Search parcels, agents...</span>
            <span className="ml-auto text-[10px] bg-white border border-border px-1.5 py-0.5 rounded text-muted font-mono">
              ⌘K
            </span>
          </div>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative p-2 rounded-xl text-muted hover:text-primary hover:bg-warm transition-colors"
              aria-label="Notifications"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber rounded-full ring-2 ring-white" />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-border rounded-2xl shadow-xl py-2 z-50 animate-in fade-in duration-150">
                <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                  <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                    Notifications
                  </span>
                  <span className="text-[10px] bg-forest-sage text-forest px-2 py-0.5 rounded-full font-medium">
                    2 unread
                  </span>
                </div>
                <div className="divide-y divide-border max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`px-4 py-3 hover:bg-warm transition-colors cursor-pointer ${
                        n.unread ? "bg-warm/50" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-primary">{n.title}</p>
                        <span className="text-[10px] text-muted">{n.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-2 border-t border-border text-center">
                  <button className="text-xs font-medium text-forest hover:underline">
                    Mark all as read
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-warm transition-colors"
            >
              <div className="w-9 h-9 rounded-xl bg-forest text-white flex items-center justify-center font-bold text-xs shadow-sm">
                AU
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-semibold text-primary">Aman Upadhyay</span>
                <span className="text-[10px] text-muted">{currentRoleObj?.label}</span>
              </div>
              <svg
                className={`w-4 h-4 text-muted transition-transform ${
                  profileDropdownOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-border rounded-2xl shadow-xl py-2 z-50 animate-in fade-in duration-150">
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-xs font-semibold text-primary">Aman Upadhyay</p>
                  <p className="text-[11px] text-muted truncate">aman@nexora.in</p>
                </div>
                <div className="py-1">
                  <button className="w-full text-left px-4 py-2 text-xs text-primary hover:bg-warm transition-colors flex items-center gap-2">
                    <svg className="w-4 h-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Your Profile
                  </button>
                  <button className="w-full text-left px-4 py-2 text-xs text-primary hover:bg-warm transition-colors flex items-center gap-2">
                    <svg className="w-4 h-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Settings
                  </button>
                </div>
                <div className="border-t border-border pt-1">
                  <button onClick={() => {
    setProfileDropdownOpen(false);
    onLogout();
  }} className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2 font-medium">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
