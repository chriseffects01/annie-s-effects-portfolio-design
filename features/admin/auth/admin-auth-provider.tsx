"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { adminService } from "@/features/admin/services/admin-service";
import type { AdminIdentity } from "@/features/admin/services/admin-service";
import type { ApiError } from "@/lib/api-client";

export type AdminAuthStatus = "checking" | "authenticated" | "unauthenticated" | "error";
type AdminAuthValue = {
  status: AdminAuthStatus;
  admin: AdminIdentity | null;
  error: string | null;
  refreshSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<AdminIdentity>;
  logout: () => Promise<void>;
};

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

function isUnauthenticated(error: unknown): boolean {
  return typeof error === "object" && error !== null && "status" in error && error.status === 401;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "The Admin service is unavailable.";
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AdminAuthStatus>("checking");
  const [admin, setAdmin] = useState<AdminIdentity | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sessionRequest = useRef<{
    version: number;
    promise: Promise<void>;
  } | null>(null);
  const authVersion = useRef(0);
  const mutationVersion = useRef(0);

  const refreshSession = useCallback(() => {
    const pending = sessionRequest.current;
    if (pending?.version === authVersion.current) return pending.promise;
    const requestVersion = authVersion.current;
    setStatus("checking");
    setError(null);
    const request = adminService.getSession()
      .then(({ admin: identity }) => {
        if (requestVersion !== authVersion.current) return;
        setAdmin(identity);
        setStatus("authenticated");
      })
      .catch((reason: ApiError) => {
        if (requestVersion !== authVersion.current) return;
        setAdmin(null);
        if (isUnauthenticated(reason)) {
          setStatus("unauthenticated");
          setError(null);
        } else {
          setStatus("error");
          setError(errorMessage(reason));
        }
      })
      .finally(() => {
        if (sessionRequest.current?.promise === request) {
          sessionRequest.current = null;
        }
      });
    sessionRequest.current = { version: requestVersion, promise: request };
    return request;
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      authVersion.current += 1;
      sessionRequest.current = null;
      setAdmin(null);
      setStatus("unauthenticated");
      setError(null);
    };
    window.addEventListener("annie:unauthorized", handleUnauthorized);
    void refreshSession();
    return () => window.removeEventListener("annie:unauthorized", handleUnauthorized);
  }, [refreshSession]);

  const login = useCallback(async (email: string, password: string) => {
    const operationVersion = ++mutationVersion.current;
    setError(null);
    const { admin: identity } = await adminService.login(email, password);
    if (operationVersion !== mutationVersion.current) {
      throw new Error("Authentication changed while signing in. Please try again.");
    }
    authVersion.current += 1;
    sessionRequest.current = null;
    setAdmin(identity);
    setStatus("authenticated");
    return identity;
  }, []);

  const logout = useCallback(async () => {
    const operationVersion = ++mutationVersion.current;
    await adminService.logout();
    if (operationVersion !== mutationVersion.current) return;
    authVersion.current += 1;
    sessionRequest.current = null;
    setAdmin(null);
    setStatus("unauthenticated");
  }, []);

  return (
    <AdminAuthContext.Provider value={{ status, admin, error, refreshSession, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return context;
}
