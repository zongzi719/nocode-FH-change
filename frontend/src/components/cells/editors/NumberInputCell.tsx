import React, { useState, useEffect, useRef } from 'react';

/**
 * NumberInputCell 组件
 * 用于编辑数字类型的单元格
 *
 * 功能：
 * - 按 Enter 保存（通过触发blur实现）
 * - 按 Escape 取消
 * - 点击外部自动保存（失焦保存 - OnBlur）
 */
export const NumberInputCell: React.FC<{
  value: any;
  onSave: (value: number) => void;
  onCancel: () => void;
}> = ({ value, onSave, onCancel }) => {
  const [inputValue, setInputValue] = useState(String(value ?? ''));
  const inputRef = useRef<HTMLInputElement>(null);

  // 自动聚焦并选中文本
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, []);

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // 手动触发blur，这样会自然地触发onBlur保存
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  // 处理失焦事件
  const handleBlur = () => {
    const num = parseFloat(inputValue);
    if (!isNaN(num)) {
      onSave(num);
    } else {
      onCancel();
    }
  };

  return (
    <input
      ref={inputRef}
      type="number"
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      step="any"
      className="
        w-full px-2 py-1
        bg-white border-2 border-blue-500 rounded
        text-sm text-slate-700 text-right font-mono
        focus:outline-none focus:ring-2 focus:ring-blue-300
        placeholder:text-slate-400
      "
      placeholder="0"
    />
  );
};
