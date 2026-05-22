type AdminEmptyStateProps = {
  colSpan: number;
  message?: string;
};

export function AdminEmptyState({ colSpan, message = "暂无数据" }: AdminEmptyStateProps) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-5 py-0">
        <div className="flex min-h-[360px] items-center justify-center text-sm text-[#6B7280]">{message}</div>
      </td>
    </tr>
  );
}