"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, ClipboardCheck, FileText, ListTree, MessageSquare, Newspaper, ScrollText, ShieldCheck } from "lucide-react";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminToast } from "@/components/admin-toast";
import { DataTable } from "@/components/data-table";
import { apiFailureMessage, getDashboard, type AdminRow, type DashboardStat } from "@/lib/api";

const statIcons = [ClipboardCheck, BadgeCheck, ShieldCheck, Newspaper, MessageSquare, FileText, ListTree, ScrollText];
const initialDashboard = { stats: [] as DashboardStat[], latestContents: [] as AdminRow[], latestApplications: [] as AdminRow[] };

export function DashboardOverview() {
  const [dashboard, setDashboard] = useState(initialDashboard);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    void getDashboard()
      .then((data) => {
        if (cancelled) {
          return;
        }
        setDashboard(data);
        setMessage("");
      })
      .catch((error) => {
        if (!cancelled) {
          setMessage(apiFailureMessage(error, "加载控制台失败"));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden">
      <AdminPageHeader title="控制台" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-8">
        {isLoading
          ? Array.from({ length: 8 }, (_, index) => (
              <div key={`dashboard-stat-${index}`} className="rounded-xl border border-[#E5DED2] bg-white px-4 py-4 shadow-soft">
                <div className="flex items-center justify-between gap-3">
                  <div className="h-4 w-20 animate-pulse rounded bg-[#E5DED2]" />
                  <div className="h-4 w-4 animate-pulse rounded bg-[#D4CABA]" />
                </div>
                <div className="mt-4 h-8 w-16 animate-pulse rounded bg-[#D4CABA]" />
              </div>
            ))
          : dashboard.stats.map((item, index) => {
              const Icon = statIcons[index] ?? ClipboardCheck;
              return <div key={item.label} className="rounded-xl border border-line bg-white px-4 py-3 shadow-soft"><div className="flex items-center justify-between gap-3"><p className="text-xs text-ink/60">{item.label}</p><Icon className="h-4 w-4 text-gold" /></div><p className="mt-2 text-2xl font-semibold text-ink">{item.value}</p></div>;
            })}
      </div>
      <section className="mt-4 grid min-h-0 flex-1 gap-4 xl:grid-cols-2">
        <div className="flex min-h-0 flex-col">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Newspaper className="h-4 w-4 text-gold" />最新内容</h2>
          <div className="min-h-0 flex-1 overflow-hidden">
            <DataTable rows={dashboard.latestContents} isLoading={isLoading} />
          </div>
        </div>
        <div className="flex min-h-0 flex-col">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><ClipboardCheck className="h-4 w-4 text-gold" />最新机构申请</h2>
          <div className="min-h-0 flex-1 overflow-hidden">
            <DataTable rows={dashboard.latestApplications} isLoading={isLoading} />
          </div>
        </div>
      </section>
      {message ? <AdminToast tone="error" text={message} onDismiss={() => setMessage("")} /> : null}
    </section>
  );
}