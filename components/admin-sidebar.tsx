"use client";

import Link from "next/link";
import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { BadgeCheck, CalendarDays, Circle, ClipboardCheck, FileArchive, FileText, LayoutDashboard, ListTree, MessageSquare, Newspaper, ScrollText, Settings, ShieldCheck, UserCog, Users } from "lucide-react";
import { useAdminAccess } from "@/components/admin-access-context";
import { Button } from "@/components/ui/button";
import { clearAdminToken } from "@/lib/admin-session";

const iconMap = {
  BadgeCheck,
  CalendarDays,
  ClipboardCheck,
  FileArchive,
  FileText,
  LayoutDashboard,
  ListTree,
  MessageSquare,
  Newspaper,
  ScrollText,
  Settings,
  ShieldCheck,
  UserCog,
  Users
};

export function AdminSidebar({ collapsed, apiMode, onToggleCollapsed }: { collapsed: boolean; apiMode: string; onToggleCollapsed: () => void }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { admin, menus, roles } = useAdminAccess();
  const visibleMenus = menus.filter((item) => item.menuType === "menu" && item.isVisible && item.path).sort((a, b) => a.sortOrder - b.sortOrder);

  function handleLogout() {
    clearAdminToken();
    router.replace("/login");
  }

  return (
    <aside className="flex h-screen flex-col border-r border-line bg-ink px-3 py-4 text-ivory">
      <div className="flex items-center justify-between gap-2 px-1">
        <Link href="/" className={`block font-semibold ${collapsed ? "text-base" : "text-lg"}`}>
          {collapsed ? "AP" : "Ala.pet Admin"}
        </Link>
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-ivory hover:bg-ivory/10 hover:text-gold" onClick={onToggleCollapsed} aria-label={collapsed ? "展开菜单" : "收起菜单"}>
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </Button>
      </div>

      <nav className="no-scrollbar mt-4 min-h-0 flex-1 space-y-1 overflow-y-auto text-sm" aria-label="后台主菜单">
        {visibleMenus.map((item, index) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap] ?? Circle;
          const group = groupForMenu(item.menuCode);
          const previousGroup = visibleMenus[index - 1] ? groupForMenu(visibleMenus[index - 1].menuCode) : "";
          const showGroup = !collapsed && group && previousGroup !== group;
          const isActive = item.path === "/" ? pathname === "/" || pathname === "/dashboard" : pathname.startsWith(item.path);
          return (
            <div key={item.id}>
              {showGroup ? <p className="mt-3 px-3 text-[11px] font-semibold uppercase tracking-normal text-ivory/40">{group}</p> : null}
              <Link href={item.path} className={`flex items-center rounded-md transition-colors ${collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2"} ${isActive ? "bg-ivory/12 text-gold" : "text-ivory/75 hover:bg-ivory/10 hover:text-gold"}`} title={collapsed ? item.menuName : undefined}>
                <Icon className="h-4 w-4" />
                {collapsed ? null : <span className="truncate">{item.menuName}</span>}
              </Link>
            </div>
          );
        })}
      </nav>

      <div className="mt-3 border-t border-ivory/10 pt-3">
        {collapsed ? null : (
          <div className="mb-2 rounded-md bg-ivory/5 px-3 py-2">
            <p className="truncate text-xs font-semibold text-ivory/90">{admin.adminName || "当前管理员"}</p>
            <p className="mt-1 truncate text-[11px] text-ivory/55">{roles.map((role) => role.roleName).join("、") || "未分配角色"}</p>
            <p className="mt-1 inline-flex rounded border border-ivory/15 px-2 py-0.5 text-[10px] font-semibold text-ivory/65">{apiMode}</p>
          </div>
        )}
        <Button type="button" variant="ghost" size="sm" className={`w-full justify-center text-ivory hover:bg-ivory/10 hover:text-gold ${collapsed ? "px-0" : "justify-start"}`} onClick={handleLogout} title={collapsed ? "退出登录" : undefined}>
          <LogOut className="h-4 w-4" />
          {collapsed ? null : "退出登录"}
        </Button>
      </div>
    </aside>
  );
}

function groupForMenu(menuCode: string) {
  if (menuCode === "dashboard") return "概览";
  if (["users", "admin_accounts", "admin_roles"].includes(menuCode)) return "账号与权限";
  if (["navigation_menus", "system_settings"].includes(menuCode)) return "配置";
  if (["organization_reviews", "organizations"].includes(menuCode)) return "机构";
  if (["content_reviews", "contents", "events"].includes(menuCode)) return "内容";
  if (menuCode === "comments") return "互动";
  if (["reports", "files"].includes(menuCode)) return "官方内容";
  if (menuCode === "operation_logs") return "系统";
  return "其他";
}