import { AdminPageHeader } from "@/components/admin-page-header";

export function PageTitle({ title }: { title: string; description: string }) {
  return <AdminPageHeader title={title} />;
}