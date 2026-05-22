type AdminTableSkeletonProps = {
  columns: number;
  rowCount?: number;
};

export function AdminTableSkeleton({ columns, rowCount = 8 }: AdminTableSkeletonProps) {
  return Array.from({ length: rowCount }).map((_, rowIndex) => (
    <tr key={`skeleton-${rowIndex}`} className="border-b border-[#E5DED2]">
      {Array.from({ length: columns }).map((__, columnIndex) => (
        <td key={`skeleton-${rowIndex}-${columnIndex}`} className="px-5 py-4">
          <div className="h-4 w-24 animate-pulse rounded bg-[#E5DED2]" />
        </td>
      ))}
    </tr>
  ));
}