import React, { useState, useEffect, useRef } from 'react';

/**
 * TextInputCell 组件
 * 用于编辑文本类型的单元格
 *
 * 功能：
 * - 按 Enter 保存（通过触发blur实现）
 * - 按 Escape 取消
 * - 点击外部自动保存（失焦保存 - OnBlur）
 */
export const TextInputCell: React.FC<{
  value: any;
  onSave: (value: string) => void;
  onCancel: () => void;
}> = ({ value, onSave, onCancel }) => {
  const [inputValue, setInputValue] = useState(String(value || ''));
  const inputRef = useRef<HTMLInputElement>(null);

  // 自动聚焦并将光标移到末尾（不选中，避免输入时删除原值）
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      // 将光标移到文本末尾，而不是选中文本
      const length = inputRef.current.value.length;
      inputRef.current.setSelectionRange(length, length);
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
    onSave(inputValue);
  };

  return (
    <input
      ref={inputRef}
      type="text"
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      className="
        w-full px-2 py-1
        bg-white border-2 border-blue-500 rounded
        text-sm text-slate-700
        focus:outline-none focus:ring-2 focus:ring-blue-300
        placeholder:text-slate-400
      "
      placeholder="输入文本..."
    />
  );
};
