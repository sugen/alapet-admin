import { EntityPage } from "@/components/entity-page";

export default function OrganizationsPage() {
  return <EntityPage entity="organizations" title="行业号管理" description="维护行业号认证状态、主页 slug 和机构资料，内容关联统一使用 organization_id。" />;
}