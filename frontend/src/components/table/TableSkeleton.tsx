import React from 'react';

/**
 * TableSkeleton 组件
 * 用于在表格数据加载时显示骨架屏
 */
export const TableSkeleton: React.FC<{ rowCount?: number; colCount?: number }> = ({
  rowCount = 5,
  colCount = 4,
}) => {
  return (
    <div className="w-full overflow-auto border border-slate-200 rounded-lg">
      <table className="w-full border-collapse">
        {/* 表头骨架 */}
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            {Array.from({ length: colCount }).map((_, i) => (
              <th
                key={i}
                className="px-4 py-3 text-left"
              >
                <div className="h-4 bg-slate-200 rounded animate-pulse w-24"></div>
              </th>
            ))}
          </tr>
        </thead>

        {/* 表体骨架 */}
        <tbody className="bg-white divide-y divide-slate-200">
          {Array.from({ length: rowCount }).map((_, rowIndex) => (
            <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}>
              {Array.from({ length: colCount }).map((_, colIndex) => (
                <td key={colIndex} className="px-4 py-3 border-r border-slate-200 last:border-r-0">
                  <div className="h-6 bg-slate-200 rounded animate-pulse w-full"></div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
