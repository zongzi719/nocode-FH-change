import React, { useState, useEffect, useRef } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { SelectOption } from '@/types/field.types';

/**
 * SelectInputCell 组件
 * 用于编辑选择类型的单元格（下拉菜单）
 *
 * 功能：
 * - 点击选项保存
 * - 按 Space/Enter 打开或关闭下拉菜单
 * - 按 Escape 取消
 * - 点击外部自动保存（失焦保存 - OnBlur）
 */
export const SelectInputCell: React.FC<{
  value: any;
  field: any;
  onSave: (value: string) => void;
  onCancel: () => void;
}> = ({ value, field, onSave, onCancel }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const options: SelectOption[] = field.props?.options || [];

  // 自动打开下拉菜单
  useEffect(() => {
    if (buttonRef.current) {
      buttonRef.current.focus();
      setIsOpen(true);
    }
  }, []);

  // 处理点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        onSave(selectedValue);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, selectedValue, onSave]);

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsOpen(!isOpen);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      onCancel();
    }
  };

  // 获取当前选中的选项
  const selectedOption = options.find((opt) => opt.id === selectedValue);

  // 获取颜色样式
  const getColorClasses = (color?: string) => {
    const colorMap: Record<string, { bg: string; text: string }> = {
      blue: { bg: 'bg-blue-100', text: 'text-blue-700' },
      green: { bg: 'bg-green-100', text: 'text-green-700' },
      red: { bg: 'bg-red-100', text: 'text-red-700' },
      yellow: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
      orange: { bg: 'bg-orange-100', text: 'text-orange-700' },
      purple: { bg: 'bg-purple-100', text: 'text-purple-700' },
      pink: { bg: 'bg-pink-100', text: 'text-pink-700' },
      gray: { bg: 'bg-gray-100', text: 'text-gray-700' },
      cyan: { bg: 'bg-cyan-100', text: 'text-cyan-700' },
      indigo: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
      teal: { bg: 'bg-teal-100', text: 'text-teal-700' },
      lime: { bg: 'bg-lime-100', text: 'text-lime-700' },
    };
    return colorMap[color || 'gray'] || colorMap.gray;
  };

  const colorClasses = getColorClasses(selectedOption?.color);

  return (
    <div ref={containerRef} className="relative w-full">
      {/* 下拉按钮 */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className={`
          w-full px-2 py-1
          border-2 border-blue-500 rounded
          text-sm font-medium
          focus:outline-none focus:ring-2 focus:ring-blue-300
          flex items-center justify-between gap-2
          transition-colors
          ${colorClasses.bg} ${colorClasses.text}
        `}
      >
        <span className="truncate">
          {selectedOption?.name || '选择...'}
        </span>
        <ChevronDown className="h-4 w-4 flex-shrink-0" />
      </button>

      {/* 下拉菜单 */}
      {isOpen && (
        <div
          className="
            absolute z-50 mt-1 w-full
            bg-white border border-slate-200 rounded-lg
            shadow-lg max-h-60 overflow-auto
            py-1
          "
        >
          {options.map((option) => {
            const optionColors = getColorClasses(option.color);
            const isSelected = option.id === selectedValue;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setSelectedValue(option.id);
                  setIsOpen(false);
                  onSave(option.id);
                }}
                className={`
                  w-full px-3 py-2
                  text-sm text-left
                  flex items-center justify-between gap-2
                  transition-colors
                  hover:bg-slate-50
                  ${isSelected ? 'bg-blue-50' : ''}
                `}
              >
                <span
                  className={`
                    inline-flex items-center px-2 py-0.5
                    rounded-full text-xs font-medium
                    ${optionColors.bg} ${optionColors.text}
                  `}
                >
                  {option.name}
                </span>
                {isSelected && (
                  <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
