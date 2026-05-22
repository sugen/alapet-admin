import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AdminPageHeaderProps = {
  title: string;
  actions?: ReactNode;
  className?: string;
};

export function AdminPageHeader({ title, actions, className }: AdminPageHeaderProps) {
  return (
    <div className={cn("mb-5 flex min-h-[56px] items-center justify-between gap-4", className)}>
      <h1 className="min-w-0 text-2xl font-semibold text-[#111827]">{title}</h1>
      {actions ? <div className="flex max-w-full flex-wrap items-center justify-end gap-2">{actions}</div> : null}
    </div>
  );
}