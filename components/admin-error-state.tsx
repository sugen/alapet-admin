type AdminErrorStateProps = {
  colSpan: number;
  message?: string;
};

export function AdminErrorState({ colSpan, message = "数据加载失败，请刷新后重试" }: AdminErrorStateProps) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-5 py-0">
        <div className="flex min-h-[360px] items-center justify-center text-sm font-medium text-[#B45309]">{message}</div>
      </td>
    </tr>
  );
}