"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { AdminAccessGuard } from "@/components/admin-access-guard";
import { AdminRouteSkeleton } from "@/components/admin-route-skeleton";
import { AdminSidebar } from "@/components/admin-sidebar";

export function AdminShell({ children }: { children: ReactNode }) {
  const apiMode = process.env.NEXT_PUBLIC_API_MODE || "real";
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("admin-sidebar-collapsed");
    if (stored === "1") {
      setCollapsed(true);
    }
  }, []);

  function handleToggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem("admin-sidebar-collapsed", next ? "1" : "0");
      return next;
    });
  }

  return (
    <AdminAccessGuard loadingFallback={<ShellFrame collapsed={collapsed} sidebar={<AdminSidebarSkeleton collapsed={collapsed} />}><AdminRouteSkeleton /></ShellFrame>}>
      {() => (
        <ShellFrame collapsed={collapsed} sidebar={<AdminSidebar collapsed={collapsed} apiMode={apiMode} onToggleCollapsed={handleToggleCollapsed} />}>
          <div className="flex h-full min-h-0 flex-col">{children}</div>
        </ShellFrame>
      )}
    </AdminAccessGuard>
  );
}

function ShellFrame({ collapsed, sidebar, children }: { collapsed: boolean; sidebar: ReactNode; children: ReactNode }) {
  return (
    <div className="h-screen overflow-hidden bg-[#F7F3EA] text-ink lg:grid" style={{ gridTemplateColumns: collapsed ? "80px minmax(0,1fr)" : "260px minmax(0,1fr)" }}>
      {sidebar}
      <div className="min-w-0 overflow-hidden">
        <main className="no-scrollbar flex h-full min-h-0 min-w-0 flex-col overflow-auto px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-5">{children}</main>
      </div>
    </div>
  );
}

function AdminSidebarSkeleton({ collapsed }: { collapsed: boolean }) {
  return (
    <aside className="flex h-screen flex-col border-r border-line bg-ink px-3 py-4 text-ivory">
      <div className="flex items-center justify-between gap-2 px-1">
        <div className={`h-6 animate-pulse rounded bg-ivory/15 ${collapsed ? "w-8" : "w-32"}`} />
        <div className="h-8 w-8 animate-pulse rounded bg-ivory/15" />
      </div>
      <div className="mt-4 space-y-3">
        {Array.from({ length: collapsed ? 8 : 10 }, (_, index) => (
          <div key={`sidebar-skeleton-${index}`} className={`flex items-center rounded-md ${collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2"}`}>
            <div className="h-4 w-4 animate-pulse rounded bg-ivory/15" />
            {collapsed ? null : <div className="h-4 w-24 animate-pulse rounded bg-ivory/15" />}
          </div>
        ))}
      </div>
      <div className="mt-auto border-t border-ivory/10 pt-3">
        {collapsed ? null : (
          <div className="mb-2 rounded-md bg-ivory/5 px-3 py-2">
            <div className="h-4 w-24 animate-pulse rounded bg-ivory/15" />
            <div className="mt-2 h-3 w-32 animate-pulse rounded bg-ivory/10" />
            <div className="mt-2 h-5 w-16 animate-pulse rounded bg-ivory/10" />
          </div>
        )}
        <div className={`h-8 animate-pulse rounded bg-ivory/10 ${collapsed ? "w-8" : "w-full"}`} />
      </div>
    </aside>
  );
}