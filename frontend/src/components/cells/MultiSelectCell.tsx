import React, { useState, useRef, useEffect } from 'react';
import type { CellProps } from './cell.types';
import type { SelectOption } from '@/types/field.types';

/**
 * MultiSelect 单元格组件
 * 显示多选标签，支持下拉选择
 */
export const MultiSelectCell: React.FC<CellProps> = ({
  value,
  field,
  recordId,
  isEditing,
  onSave,
}) => {
  const options = (field.props?.options || []) as SelectOption[];
  const selectedIds = Array.isArray(value) ? value : [];

  const [isOpen, setIsOpen] = useState(false);
  const [selectedValues, setSelectedValues] = useState<string[]>(selectedIds);
  const containerRef = useRef<HTMLDivElement>(null);

  // 编辑模式
  useEffect(() => {
    if (isEditing) {
      setIsOpen(true);
    }
  }, [isEditing]);

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        if (onSave && isEditing) {
          onSave(selectedValues);
        }
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, selectedValues, onSave, isEditing]);

  const handleToggleOption = (optionId: string) => {
    const newSelected = selectedValues.includes(optionId)
      ? selectedValues.filter(id => id !== optionId)
      : [...selectedValues, optionId];

    setSelectedValues(newSelected);
  };

  const selectedOptions = options.filter(opt => selectedIds.includes(opt.id));

  // 显示模式
  if (!isEditing) {
    if (selectedOptions.length === 0) {
      return <span className="text-slate-300">—</span>;
    }

    return (
      <div className="flex flex-wrap gap-1">
        {selectedOptions.map((option) => (
          <span
            key={option.id}
            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
            style={{
              backgroundColor: option.color || '#e2e8f0',
              color: '#1e293b',
            }}
          >
            {option.name}
          </span>
        ))}
      </div>
    );
  }

  // 编辑模式
  return (
    <div ref={containerRef} className="relative w-full">
      <div className="flex flex-wrap gap-1 p-1 bg-white border-2 border-blue-500 rounded min-h-[32px]">
        {selectedValues.map((id) => {
          const option = options.find(opt => opt.id === id);
          if (!option) return null;
          return (
            <span
              key={option.id}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium"
              style={{
                backgroundColor: option.color || '#e2e8f0',
                color: '#1e293b',
              }}
            >
              {option.name}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleOption(option.id);
                }}
                className="hover:bg-black/10 rounded"
              >
                ×
              </button>
            </span>
          );
        })}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-auto">
          {options.map((option) => (
            <div
              key={option.id}
              className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-slate-50"
              onClick={() => handleToggleOption(option.id)}
            >
              <input
                type="checkbox"
                checked={selectedValues.includes(option.id)}
                onChange={() => {}}
                className="w-4 h-4 rounded border-slate-300 text-blue-600"
              />
              <span
                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                style={{
                  backgroundColor: option.color || '#e2e8f0',
                  color: '#1e293b',
                }}
              >
                {option.name}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
