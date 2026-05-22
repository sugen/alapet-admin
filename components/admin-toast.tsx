"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

type AdminToastProps = {
  tone: "success" | "error";
  text: string;
  onDismiss: () => void;
};

export function AdminToast({ tone, text, onDismiss }: AdminToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(), 2600);
    return () => {
      window.clearTimeout(timer);
    };
  }, [onDismiss, text, tone]);

  const Icon = tone === "error" ? AlertCircle : CheckCircle2;

  return (
    <div className="pointer-events-none fixed right-6 top-5 z-[80]">
      <div
        className={cn(
          "flex min-w-[220px] max-w-[360px] items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg",
          tone === "error" ? "border-red-200 bg-white text-red-700" : "border-[#BFD9D0] bg-white text-[#0D5C46]"
        )}
        role="status"
        aria-live="polite"
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{text}</span>
      </div>
    </div>
  );
}