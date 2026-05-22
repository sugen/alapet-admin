"use client";

import type { FormEvent } from "react";
import { AdminPageHeader } from "@/components/admin-page-header";

export type AdminFilterOption = {
  value: string;
  label: string;
};

type AdminToolbarProps = {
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
  onKeywordChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onQuery: () => void;
  onReset: () => void;
  onRefresh: () => void;
  onCreate?: () => void;
};

const inputClass =
  "h-9 w-64 rounded-lg border border-[#D8CFC1] bg-white px-3 text-sm text-[#111827] outline-none transition-all placeholder:text-[#9CA3AF] focus:border-[#0D5C46] focus:ring-2 focus:ring-[#0D5C46]/10";
const selectClass = "h-9 rounded-lg border border-[#D8CFC1] bg-white px-3 text-sm text-[#111827] outline-none transition-all focus:border-[#0D5C46]";
const secondaryButtonClass =
  "inline-flex h-9 items-center gap-1 rounded-lg border border-[#D8CFC1] bg-white px-3 text-sm font-medium text-[#111827] transition-all hover:border-[#0D5C46]/40 hover:bg-[#0D5C46]/5 hover:text-[#0D5C46] disabled:cursor-not-allowed disabled:opacity-50";
const primaryButtonClass = "inline-flex h-9 items-center rounded-lg bg-[#0D5C46] px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#083D30] disabled:cursor-not-allowed disabled:opacity-50";
const darkButtonClass = "inline-flex h-9 items-center rounded-lg bg-[#111713] px-4 text-sm font-semibold text-white transition-all hover:bg-black disabled:cursor-not-allowed disabled:opacity-50";

export function AdminToolbar({
  title,
  keyword,
  status,
  statusOptions,
  searchPlaceholder,
  createLabel,
  loading = false,
  createDisabled = true,
  onKeywordChange,
  onStatusChange,
  onQuery,
  onReset,
  onRefresh,
  onCreate
}: AdminToolbarProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onQuery();
  }

  return (
    <AdminPageHeader
      title={title}
      actions={(
        <form className="flex max-w-full flex-wrap items-center justify-end gap-2" onSubmit={handleSubmit}>
          <input className={inputClass} value={keyword} onChange={(event) => onKeywordChange(event.target.value)} placeholder={searchPlaceholder} aria-label="关键词搜索" />
          {statusOptions.length ? (
            <select className={selectClass} value={status} onChange={(event) => onStatusChange(event.target.value)} aria-label="状态筛选">
              <option value="">全部状态</option>
              {statusOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          ) : null}
          <button type="submit" className={primaryButtonClass} disabled={loading}>
            查询
          </button>
          <button type="button" className={secondaryButtonClass} disabled={loading} onClick={onReset}>
            重置
          </button>
          <button type="button" className={darkButtonClass} disabled={loading || createDisabled || !onCreate} onClick={() => onCreate?.()}>
            {createLabel}
          </button>
          <button type="button" className={secondaryButtonClass} disabled={loading} onClick={onRefresh}>
            刷新
          </button>
        </form>
      )}
    />
  );
}