import React from 'react';
import type { CellProps} from './cell.types';

/**
 * Member 单元格组件
 * 显示用户/成员信息
 */
export const MemberCell: React.FC<CellProps> = ({
  value,
  field,
  recordId,
  isEditing,
  onSave,
}) => {
  if (!value) {
    return <span className="text-slate-300">—</span>;
  }

  // 支持单个成员或多个成员
  const members = Array.isArray(value) ? value : [value];

  return (
    <div className="flex flex-wrap gap-2">
      {members.map((member: any, index: number) => {
        const name = member.name || member.userName || member.email || 'Unknown';
        const avatar = member.avatar || member.avatarUrl;
        const initials = name.substring(0, 2).toUpperCase();

        return (
          <div
            key={member.id || index}
            className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-100 rounded text-sm"
          >
            {avatar ? (
              <img
                src={avatar}
                alt={name}
                className="w-5 h-5 rounded-full object-cover"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-[10px] text-white font-medium">
                {initials}
              </div>
            )}
            <span className="text-slate-700">{name}</span>
          </div>
        );
      })}
    </div>
  );
};
