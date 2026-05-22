"use client";

import { cn } from "@/lib/utils";

type AdminPaginationProps = {
  total: number;
  page: number;
  pageSize: number;
  loading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

const paginationButtonClass =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-[#D8CFC1] bg-white px-3 text-sm font-medium text-[#374151] transition-all hover:border-[#0D5C46]/40 hover:text-[#0D5C46] disabled:cursor-not-allowed disabled:opacity-40";

export function AdminPagination({ total, page, pageSize, loading = false, onPageChange, onPageSizeChange }: AdminPaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(page, 1), pageCount);
  const showSkeleton = loading && total === 0;

  if (showSkeleton) {
    return (
      <div className="flex items-center justify-between gap-4 border-t border-[#E5DED2] bg-white px-5 py-3">
        <div className="flex items-center gap-2">
          <div className="h-4 w-20 animate-pulse rounded bg-[#E5DED2]" />
          <div className="h-4 w-24 animate-pulse rounded bg-[#E5DED2]" />
          <div className="h-4 w-24 animate-pulse rounded bg-[#E5DED2]" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-9 w-16 animate-pulse rounded-lg bg-[#E5DED2]" />
          <div className="h-9 w-9 animate-pulse rounded-lg bg-[#E5DED2]" />
          <div className="h-9 w-16 animate-pulse rounded-lg bg-[#E5DED2]" />
          <div className="h-9 w-20 animate-pulse rounded-lg bg-[#E5DED2]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5DED2] bg-white px-5 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#6B7280]">
        <span>共 {total} 条</span>
        <span>每页 {pageSize} 条</span>
        <span>
          当前第 {currentPage} / {pageCount} 页
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button type="button" className={paginationButtonClass} disabled={loading || currentPage <= 1} onClick={() => onPageChange(currentPage - 1)}>
          上一页
        </button>
        {visiblePages(currentPage, pageCount).map((value) => (
          <button
            key={value}
            type="button"
            className={cn(paginationButtonClass, value === currentPage && "border-[#0D5C46] bg-[#0D5C46] text-white hover:border-[#0D5C46] hover:text-white")}
            disabled={loading}
            onClick={() => onPageChange(value)}
          >
            {value}
          </button>
        ))}
        <button type="button" className={paginationButtonClass} disabled={loading || currentPage >= pageCount} onClick={() => onPageChange(currentPage + 1)}>
          下一页
        </button>
        <select
          className="h-9 rounded-lg border border-[#D8CFC1] bg-white px-3 text-sm text-[#111827] outline-none transition-all focus:border-[#0D5C46] disabled:cursor-not-allowed disabled:opacity-40"
          value={pageSize}
          disabled={loading}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          aria-label="每页条数"
        >
          {[10, 20, 50].map((value) => (
            <option key={value} value={value}>
              {value} 条/页
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function visiblePages(currentPage: number, pageCount: number) {
  if (pageCount <= 5) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }
  let start = Math.max(1, currentPage - 2);
  let end = Math.min(pageCount, start + 4);
  start = Math.max(1, end - 4);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}