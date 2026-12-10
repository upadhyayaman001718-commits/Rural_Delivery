"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { apiFetch } from "@/lib/api";

export type RoleType = "CUSTOMER" | "DELIVERY_AGENT" | "COLLECTION_PARTNER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  role?: string | null;
  roles?: string[] | null;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  roles: RoleType[];
  currentRole: RoleType;
  setCurrentRole: (role: RoleType) => void;
  isLoading: boolean;
  error: string | null;
  login: (identifier: string, password: string) => Promise<void>;
  register: (name: string, identifier: string, password: string, isEmail: boolean) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<RoleType[]>(["CUSTOMER"]);
  const [currentRole, setCurrentRole] = useState<RoleType>("CUSTOMER");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const normalizeRoles = (userData: any): RoleType[] => {
    let rawRoles: string[] = [];
    if (Array.isArray(userData.roles)) {
      rawRoles = userData.roles;
    } else if (typeof userData.role === "string") {
      rawRoles = [userData.role];
    } else {
      rawRoles = ["CUSTOMER"];
    }

    const validRoles: RoleType[] = ["CUSTOMER", "DELIVERY_AGENT", "COLLECTION_PARTNER", "ADMIN"];
    const filtered = rawRoles.filter((r): r is RoleType => validRoles.includes(r as RoleType));
    return filtered.length > 0 ? filtered : ["CUSTOMER"];
  };

  const refreshUser = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await apiFetch<{ user: User }>("/auth/me");
      if (res && res.user) {
        setUser(res.user);
        const userRoles = normalizeRoles(res.user);
        setRoles(userRoles);
        // If current role is not in userRoles, switch to the first available role
        setCurrentRole((prev) => (userRoles.includes(prev) ? prev : userRoles[0]));
      } else {
        setUser(null);
      }
    } catch (err: any) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (identifier: string, password: string) => {
    setError(null);
    const isEmail = identifier.includes("@");
    const payload = isEmail ? { email: identifier, password } : { phone: identifier, password };

    try {
      const res = await apiFetch<{ user: User }>("/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (res && res.user) {
        setUser(res.user);
        const userRoles = normalizeRoles(res.user);
        setRoles(userRoles);
        setCurrentRole(userRoles[0]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to login");
      throw err;
    }
  };

  const register = async (name: string, identifier: string, password: string, isEmail: boolean) => {
    setError(null);
    const payload = isEmail
      ? { name, email: identifier, password }
      : { name, phone: identifier, password };

    try {
      const res = await apiFetch<{ user: User }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (res && res.user) {
        setUser(res.user);
        const userRoles = normalizeRoles(res.user);
        setRoles(userRoles);
        setCurrentRole(userRoles[0]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to register");
      throw err;
    }
  };

  const logout = async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch (e) {
      // ignore
    } finally {
      setUser(null);
      setRoles(["CUSTOMER"]);
      setCurrentRole("CUSTOMER");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        roles,
        currentRole,
        setCurrentRole,
        isLoading,
        error,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
