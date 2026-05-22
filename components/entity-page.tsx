"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminToast } from "@/components/admin-toast";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AdminListPage } from "@/components/admin-list-page";
import { AdminTable } from "@/components/admin-table";
import { apiFailureMessage, deleteEntity, entityAction, listEntityRows, submitEntity, type AdminRow, type EntityKind } from "@/lib/api";

type EntityPageProps = {
  title: string;
  description: string;
  entity: EntityKind;
};

const statusOptions: Partial<Record<EntityKind, Array<{ value: string; label: string }>>> = {
  users: [
    { value: "active", label: "启用" },
    { value: "inactive", label: "停用" }
  ],
  "navigation-menus": [
    { value: "visible", label: "显示" },
    { value: "hidden", label: "隐藏" }
  ],
  "organization-applications": [
    { value: "pending", label: "待审核" },
    { value: "reviewing", label: "审核中" },
    { value: "approved", label: "已通过" },
    { value: "rejected", label: "已拒绝" }
  ],
  organizations: [
    { value: "verified", label: "已认证" },
    { value: "active", label: "启用" },
    { value: "disabled", label: "停用" }
  ],
  "content-reviews": [
    { value: "pending", label: "待审核" },
    { value: "approved", label: "已通过" },
    { value: "rejected", label: "已拒绝" }
  ],
  contents: [
    { value: "draft", label: "草稿" },
    { value: "pending_review", label: "待审核" },
    { value: "published", label: "已发布" },
    { value: "offline", label: "已下线" }
  ],
  events: [
    { value: "draft", label: "草稿" },
    { value: "pending_review", label: "待审核" },
    { value: "published", label: "已发布" },
    { value: "offline", label: "已下线" }
  ],
  comments: [
    { value: "visible", label: "可见" },
    { value: "hidden", label: "已隐藏" },
    { value: "deleted", label: "已删除" }
  ],
  reports: [
    { value: "draft", label: "草稿" },
    { value: "published", label: "已发布" },
    { value: "offline", label: "已下线" }
  ],
  files: [
    { value: "active", label: "启用" },
    { value: "disabled", label: "停用" }
  ],
  "operation-logs": [
    { value: "success", label: "成功" },
    { value: "failed", label: "失败" }
  ]
};

const searchPlaceholder: Partial<Record<EntityKind, string>> = {
  users: "搜索用户名称",
  "navigation-menus": "搜索菜单名称",
  "organization-applications": "搜索机构名称",
  organizations: "搜索行业号名称",
  "content-reviews": "搜索内容标题",
  contents: "搜索文章标题",
  comments: "搜索评论内容",
  events: "搜索活动名称",
  reports: "搜索报告标题",
  files: "搜索文件名称",
  "operation-logs": "搜索操作关键词"
};

const createLabel: Partial<Record<EntityKind, string>> = {
  "navigation-menus": "新增菜单",
  contents: "新增文章",
  events: "新增活动",
  reports: "新增报告",
  organizations: "新增行业号"
};

const defaultPageSize = 10;

export function EntityPage({ title, description, entity }: EntityPageProps) {
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [total, setTotal] = useState(0);
  const [keywordInput, setKeywordInput] = useState("");
  const [statusInput, setStatusInput] = useState("");
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshSeed, setRefreshSeed] = useState(0);
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters = useMemo(() => statusOptions[entity] ?? [], [entity]);

  const keyword = searchParams.get("keyword")?.trim() ?? "";
  const status = searchParams.get("status")?.trim() ?? "";
  const page = positiveInteger(searchParams.get("page"), 1);
  const pageSize = normalizedPageSize(searchParams.get("page_size"));

  useEffect(() => {
    setKeywordInput(keyword);
    setStatusInput(status);
  }, [keyword, status]);

  useEffect(() => {
    let cancelled = false;

    async function loadRows() {
      setIsLoading(true);
      setLoadError("");

      try {
        const result = await listEntityRows(entity, { keyword, status, page, pageSize });
        if (cancelled) {
          return;
        }
        setRows(result.items);
        setTotal(result.total);
        setLoadError("");
      } catch (error) {
        if (cancelled) {
          return;
        }
        setRows([]);
        setTotal(0);
        setLoadError(apiFailureMessage(error, "数据加载失败，请刷新后重试").includes("：") ? "数据加载失败，请刷新后重试" : "数据加载失败，请刷新后重试");
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadRows();

    return () => {
      cancelled = true;
    };
  }, [entity, keyword, status, page, pageSize, refreshSeed]);

  async function handleAction(id: string, action: string) {
    try {
      setFeedback(null);
      if (action === "delete") {
        await deleteEntity(entity, id);
      } else if (action === "show" || action === "hide") {
        await submitEntity(entity, { status: action === "show" ? "visible" : "hidden", is_visible: action === "show" }, id);
      } else if (action === "offline") {
        await entityAction(entity, id, "offline");
      } else {
        await entityAction(entity, id, action);
      }
      setFeedback({ tone: "success", text: "操作已完成" });
      setRefreshSeed((current) => current + 1);
    } catch {
      setFeedback({ tone: "error", text: "操作失败，请刷新后重试" });
    }
  }

  const emptyText = keyword || status ? "当前筛选条件下暂无匹配记录" : "暂无数据";

  function updateQuery(next: { keyword?: string; status?: string; page?: number; pageSize?: number }) {
    const params = new URLSearchParams(searchParams.toString());
    setOrDelete(params, "keyword", next.keyword ?? keyword);
    setOrDelete(params, "status", next.status ?? status);
    setOrDelete(params, "page", String(next.page ?? page));
    setOrDelete(params, "page_size", String(next.pageSize ?? pageSize));
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function handleQuery() {
    const nextKeyword = keywordInput.trim();
    if (nextKeyword === keyword && statusInput === status && page === 1) {
      setRefreshSeed((current) => current + 1);
      return;
    }
    setFeedback(null);
    updateQuery({ keyword: nextKeyword, status: statusInput, page: 1, pageSize });
  }

  function handleReset() {
    if (!keyword && !status && page === 1 && pageSize === defaultPageSize) {
      setRefreshSeed((current) => current + 1);
      return;
    }
    setFeedback(null);
    setKeywordInput("");
    setStatusInput("");
    updateQuery({ keyword: "", status: "", page: 1, pageSize: defaultPageSize });
  }

  function handleRefresh() {
    setFeedback(null);
    setRefreshSeed((current) => current + 1);
  }

  return (
    <AdminListPage
      title={title}
      description={description}
      total={total}
      keyword={keywordInput}
      status={statusInput}
      statusOptions={filters}
      searchPlaceholder={searchPlaceholder[entity] ?? "搜索名称"}
      createLabel={createLabel[entity] ?? "新增"}
      loading={isLoading}
      createDisabled
      onKeywordChange={setKeywordInput}
      onStatusChange={setStatusInput}
      onQuery={handleQuery}
      onReset={handleReset}
      onRefresh={handleRefresh}
    >
      <AdminTable
        entity={entity}
        rows={rows}
        total={total}
        page={page}
        pageSize={pageSize}
        loading={isLoading}
        error={loadError}
        emptyText={emptyText}
        onAction={handleAction}
        onPageChange={(nextPage) => updateQuery({ page: nextPage, pageSize })}
        onPageSizeChange={(nextPageSize) => updateQuery({ page: 1, pageSize: nextPageSize })}
      />
      {feedback ? <AdminToast tone={feedback.tone} text={feedback.text} onDismiss={() => setFeedback(null)} /> : null}
    </AdminListPage>
  );
}

function positiveInteger(value: string | null, fallback: number) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function normalizedPageSize(value: string | null) {
  const parsed = positiveInteger(value, defaultPageSize);
  return [10, 20, 50].includes(parsed) ? parsed : defaultPageSize;
}

function setOrDelete(params: URLSearchParams, key: string, value: string) {
  const normalized = value.trim();
  if (!normalized || normalized === "0") {
    params.delete(key);
    return;
  }
  if ((key === "page" && normalized === "1") || (key === "page_size" && normalized === String(defaultPageSize))) {
    params.delete(key);
    return;
  }
  params.set(key, normalized);
}