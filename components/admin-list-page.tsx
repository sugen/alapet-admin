import type { ReactNode } from "react";
import { AdminToolbar, type AdminFilterOption } from "@/components/admin-toolbar";

type AdminListPageProps = {
  title: string;
  description: string;
  total: number;
  keyword: string;
  status: string;
  statusOptions: AdminFilterOption[];
  searchPlaceholder: string;
  createLabel: string;
  loading?: boolean;
  note?: string;
  noteTone?: "success" | "error";
  createDisabled?: boolean;
  children: ReactNode;
  onKeywordChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onQuery: () => void;
  onReset: () => void;
  onRefresh: () => void;
  onCreate?: () => void;
};

export function AdminListPage({ children, ...props }: AdminListPageProps) {
  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden">
      <AdminToolbar {...props} />
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}