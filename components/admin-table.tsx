"use client";

import { useState } from "react";
import { useAdminAccess } from "@/components/admin-access-context";
import { AdminEmptyState } from "@/components/admin-empty-state";
import { AdminErrorState } from "@/components/admin-error-state";
import { AdminPagination } from "@/components/admin-pagination";
import { AdminTableSkeleton } from "@/components/admin-table-skeleton";
import { cn } from "@/lib/utils";
import type { AdminRow, EntityKind } from "@/lib/api";

type AdminTableProps = {
  entity: EntityKind;
  rows: AdminRow[];
  total: number;
  page: number;
  pageSize: number;
  loading?: boolean;
  error?: string;
  emptyText?: string;
  onAction?: (id: string, action: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

type AdminTableColumn = {
  key: string;
  header: string;
  render: (row: AdminRow) => React.ReactNode;
  cellClassName?: string;
};

type RowAction = {
  label: string;
  action: string;
  tone?: "default" | "danger";
  placement?: "primary" | "more";
};

const actionButtonClass =
  "inline-flex h-9 items-center gap-1 rounded-lg border border-[#D8CFC1] bg-white px-3 text-sm font-medium text-[#111827] transition-all hover:border-[#0D5C46]/40 hover:bg-[#0D5C46]/5 hover:text-[#0D5C46] disabled:cursor-not-allowed disabled:opacity-50";
const dangerButtonClass =
  "inline-flex h-9 items-center rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-600 transition-all hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50";

export function AdminTable({ entity, rows, total, page, pageSize, loading = false, error, emptyText = "暂无数据", onAction, onPageChange, onPageSizeChange }: AdminTableProps) {
  const [detailRow, setDetailRow] = useState<AdminRow | null>(null);
  const columns = columnsFor(entity);
  const allColumns = [
    ...columns,
    {
      key: "detail",
      header: "详情",
      render: (row: AdminRow) => (
        <button type="button" className={actionButtonClass} onClick={() => setDetailRow(row)}>
          详情
        </button>
      ),
      cellClassName: "whitespace-nowrap"
    },
    {
      key: "actions",
      header: "操作",
      render: (row: AdminRow) => <ActionButtons entity={entity} row={row} onAction={onAction} />,
      cellClassName: "whitespace-nowrap"
    }
  ] satisfies AdminTableColumn[];

  return (
    <>
      <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[#E5DED2] bg-white">
        <div className="no-scrollbar min-h-0 flex-1 overflow-auto">
          <table className="min-w-full min-w-[1080px] border-collapse">
            <thead className="bg-[#111713] text-white">
              <tr>
                {allColumns.map((column) => (
                  <th key={column.key} className="whitespace-nowrap px-5 py-4 text-left text-sm font-semibold">
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? <AdminTableSkeleton columns={allColumns.length} /> : null}
              {!loading && error ? <AdminErrorState colSpan={allColumns.length} message={error} /> : null}
              {!loading && !error && rows.length
                ? rows.map((row) => (
                    <tr key={row.id} className="border-b border-[#E5DED2] transition-colors hover:bg-[#F8FAFC]">
                      {allColumns.map((column) => (
                        <td key={`${row.id}-${column.key}`} className={cn("px-5 py-4 align-top text-sm text-[#374151]", column.cellClassName)}>
                          {column.render(row)}
                        </td>
                      ))}
                    </tr>
                  ))
                : null}
              {!loading && !error && rows.length === 0 ? <AdminEmptyState colSpan={allColumns.length} message={emptyText} /> : null}
            </tbody>
          </table>
        </div>
        <div className="shrink-0">
          <AdminPagination total={total} page={page} pageSize={pageSize} loading={loading} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />
        </div>
      </div>
      <DetailsDrawer row={detailRow} onClose={() => setDetailRow(null)} />
    </>
  );
}

function columnsFor(entity: EntityKind): AdminTableColumn[] {
  const columns: AdminTableColumn[] = [
    { key: "id", header: "ID", render: (row) => <TruncatedText value={row.id} className="max-w-[88px] font-medium text-[#111827]" /> },
    { key: "name", header: nameHeader(entity), render: (row) => <TruncatedText value={row.name} className="max-w-[320px] font-semibold text-[#111827]" /> },
    { key: "status", header: "状态", render: (row) => <StatusBadge value={row.status} />, cellClassName: "whitespace-nowrap" },
    { key: "owner", header: ownerHeader(entity), render: (row) => <TruncatedText value={row.owner} className="max-w-[180px]" /> }
  ];

  if (entity === "navigation-menus") {
    columns.splice(2, 0, { key: "path", header: "路径", render: (row) => <TruncatedText value={row.path ?? "-"} className="max-w-[220px]" /> });
  }

  if (entity === "organizations") {
    columns.splice(2, 0, { key: "slug", header: "行业号", render: (row) => <TruncatedText value={row.slug ?? "-"} className="max-w-[200px]" /> });
  }

  if (entity === "users") {
    columns.splice(2, 0, { key: "email", header: "邮箱", render: (row) => <TruncatedText value={row.email ?? "-"} className="max-w-[220px]" /> });
    columns.splice(3, 0, { key: "role", header: "角色", render: (row) => <TruncatedText value={row.role ?? "-"} className="max-w-[160px]" /> });
  }

  if (["contents", "events", "content-reviews", "organization-applications", "reports", "files", "comments"].includes(entity)) {
    columns.splice(2, 0, { key: "type", header: "类型", render: (row) => <TypeBadge value={row.type ?? "-"} />, cellClassName: "whitespace-nowrap" });
  }

  columns.push({ key: "updatedAt", header: "更新时间", render: (row) => <TruncatedText value={row.updatedAt} className="max-w-[160px]" />, cellClassName: "whitespace-nowrap" });

  return columns;
}

function ActionButtons({ entity, row, onAction }: { entity: EntityKind; row: AdminRow; onAction?: (id: string, action: string) => void }) {
  const { can } = useAdminAccess();
  const editableEntities = new Set<EntityKind>(["navigation-menus", "contents", "events", "reports", "organizations"]);
  const actions = rowActions(entity, row).filter((item) => can(permissionForAction(entity, item.action)));
  const primaryActions = actions.filter((item) => item.placement !== "more");
  const moreActions = actions.filter((item) => item.placement === "more");
  const showEdit = editableEntities.has(entity);
  const showMore = showEdit || moreActions.length > 0;

  if (!primaryActions.length && !showEdit && !showMore) {
    return <span className="text-[#9CA3AF]">-</span>;
  }

  return (
    <div className="flex items-center gap-2 whitespace-nowrap">
      {showEdit ? (
        <button type="button" className={actionButtonClass} disabled>
          编辑
        </button>
      ) : null}
      {primaryActions.map((item) => (
        <button
          key={item.action}
          type="button"
          className={item.tone === "danger" ? dangerButtonClass : actionButtonClass}
          onClick={() => onAction?.(row.id, item.action)}
        >
          {item.label}
        </button>
      ))}
      {showMore ? <MoreActionsMenu items={moreActions} onAction={(action) => onAction?.(row.id, action)} /> : null}
    </div>
  );
}

function MoreActionsMenu({ items, onAction }: { items: RowAction[]; onAction: (action: string) => void }) {
  if (!items.length) {
    return (
      <button type="button" className={actionButtonClass} disabled>
        更多
      </button>
    );
  }

  return (
    <details className="relative">
      <summary className={cn(actionButtonClass, "list-none cursor-pointer [&::-webkit-details-marker]:hidden")}>更多</summary>
      <div className="absolute right-0 top-full z-20 mt-2 min-w-[132px] rounded-xl border border-[#E5DED2] bg-white p-2 shadow-lg">
        {items.map((item) => (
          <button
            key={item.action}
            type="button"
            className={cn("flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-all", item.tone === "danger" ? "text-red-600 hover:bg-red-50" : "text-[#374151] hover:bg-[#F8FAFC] hover:text-[#0D5C46]")}
            onClick={(event) => {
              onAction(item.action);
              const details = event.currentTarget.closest("details") as HTMLDetailsElement | null;
              details?.removeAttribute("open");
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </details>
  );
}

function rowActions(entity: EntityKind, row: AdminRow): RowAction[] {
  switch (entity) {
    case "organization-applications":
      return [
        { label: "通过", action: "approve" },
        { label: "拒绝", action: "reject", tone: "danger" }
      ];
    case "content-reviews":
      return [
        { label: "通过", action: "approve" },
        { label: "拒绝", action: "reject", tone: "danger" }
      ];
    case "contents":
    case "events":
      return row.status === "offline" ? [] : [{ label: "下线", action: "offline" }];
    case "comments":
      return [
        ...(row.status === "hidden" ? [] : [{ label: "隐藏", action: "hide" }]),
        { label: "删除", action: "delete", tone: "danger", placement: "more" }
      ];
    case "navigation-menus":
      return [{ label: row.status === "visible" ? "隐藏" : "显示", action: row.status === "visible" ? "hide" : "show" }];
    case "reports":
      return row.status === "published" ? [{ label: "下线", action: "offline" }] : [{ label: "发布", action: "publish" }];
    case "organizations":
      return [
        row.status === "verified" || row.status === "active"
          ? { label: "停用", action: "disable" }
          : { label: "启用", action: "enable" }
      ];
    case "files":
      return row.status === "disabled" ? [] : [{ label: "停用", action: "disable" }];
    case "users":
      return [{ label: "重置密码", action: "reset-password" }];
    default:
      return [];
  }
}

function permissionForAction(entity: EntityKind, action: string) {
  if (entity === "organization-applications") return `organization_reviews:${action}`;
  if (entity === "content-reviews") return `content_reviews:${action}`;
  if (entity === "navigation-menus") return "navigation_menus:update";
  if (entity === "operation-logs") return `operation_logs:${action}`;
  if (entity === "system-settings") return `system_settings:${action}`;
  if (entity === "users" && action === "reset-password") return "users:update";
  if (entity === "organizations" && (action === "enable" || action === "disable")) return "organizations:update";
  if (entity === "files" && action === "disable") return "files:disable";
  return `${entity}:${action}`;
}

function nameHeader(entity: EntityKind) {
  if (entity === "comments") return "评论内容";
  if (entity === "operation-logs") return "操作";
  return "名称";
}

function ownerHeader(entity: EntityKind) {
  if (entity === "comments") return "评论人";
  if (entity === "contents" || entity === "content-reviews" || entity === "events") return "机构";
  if (entity === "operation-logs") return "操作人";
  return "负责人";
}

function TruncatedText({ value, className = "" }: { value: string; className?: string }) {
  return (
    <span className={cn("block truncate", className)} title={value || "-"}>
      {value || "-"}
    </span>
  );
}

function StatusBadge({ value }: { value: string }) {
  const normalized = value || "unknown";
  const labelMap: Record<string, string> = {
    active: "启用",
    inactive: "停用",
    visible: "可见",
    hidden: "隐藏",
    verified: "已认证",
    pending: "待审核",
    pending_review: "待审核",
    reviewing: "审核中",
    approved: "已通过",
    rejected: "已拒绝",
    published: "已发布",
    offline: "已下线",
    draft: "草稿",
    success: "成功",
    disabled: "停用",
    deleted: "已删除"
  };
  const toneMap: Record<string, string> = {
    active: "bg-[#E8F2EF] text-[#0D5C46]",
    visible: "bg-[#E8F2EF] text-[#0D5C46]",
    verified: "bg-[#E8F2EF] text-[#0D5C46]",
    approved: "bg-[#E8F2EF] text-[#0D5C46]",
    published: "bg-[#E8F2EF] text-[#0D5C46]",
    success: "bg-[#E8F2EF] text-[#0D5C46]",
    pending: "bg-[#FEF3C7] text-[#92400E]",
    pending_review: "bg-[#FEF3C7] text-[#92400E]",
    reviewing: "bg-[#FEF3C7] text-[#92400E]",
    rejected: "bg-red-50 text-red-600",
    hidden: "bg-[#F3F4F6] text-[#6B7280]",
    offline: "bg-[#F3F4F6] text-[#6B7280]",
    draft: "bg-[#F3F4F6] text-[#6B7280]",
    inactive: "bg-[#F3F4F6] text-[#6B7280]",
    disabled: "bg-[#F3F4F6] text-[#6B7280]",
    deleted: "bg-red-50 text-red-600"
  };

  return <span className={cn("inline-flex rounded-md px-2 py-1 text-xs font-semibold", toneMap[normalized] ?? "bg-[#F3F4F6] text-[#6B7280]")}>{labelMap[normalized] ?? normalized}</span>;
}

function TypeBadge({ value }: { value: string }) {
  return <span className="inline-flex rounded-md bg-[#F3F4F6] px-2 py-1 text-xs font-semibold text-[#6B7280]">{value || "-"}</span>;
}

function DetailsDrawer({ row, onClose }: { row: AdminRow | null; onClose: () => void }) {
  if (!row) return null;
  const items = Object.entries(row).filter(([, value]) => {
    if (value === undefined || value === null) return false;
    if (Array.isArray(value)) return value.length > 0;
    return String(value).trim() !== "";
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35" onClick={onClose}>
      <aside className="h-full w-full max-w-[560px] bg-white shadow-xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-[#E5DED2] px-5 py-4">
          <h3 className="text-base font-semibold text-[#111827]">记录详情</h3>
          <button type="button" className={actionButtonClass} onClick={onClose}>
            关闭
          </button>
        </div>
        <div className="no-scrollbar h-[calc(100%-73px)] overflow-auto px-5 py-4">
          <dl className="grid gap-3">
            {items.map(([key, value]) => (
              <div key={key} className="rounded-xl border border-[#E5DED2] bg-[#FDFBF7] px-4 py-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">{formatFieldLabel(key)}</dt>
                <dd className="mt-1 break-all text-sm text-[#374151]">{Array.isArray(value) ? value.join("、") : String(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>
    </div>
  );
}

function formatFieldLabel(value: string) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .trim();
}