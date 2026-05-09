import React, { useState } from 'react';
import { FieldType, type FieldConfig, type SelectOption } from '@/types/field.types';

export interface FieldConfigModalProps {
  field: FieldConfig;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedField: FieldConfig) => void;
  onDelete?: () => void;
}

/**
 * 字段类型选项
 */
const FIELD_TYPE_OPTIONS = [
  { value: FieldType.text, label: '单行文本', icon: '📝' },
  { value: FieldType.long_text, label: '多行文本', icon: '📄' },
  { value: FieldType.number, label: '数字', icon: '🔢' },
  { value: FieldType.currency, label: '货币', icon: '💰' },
  { value: FieldType.percent, label: '百分比', icon: '📊' },
  { value: FieldType.rating, label: '评分', icon: '⭐' },
  { value: FieldType.checkbox, label: '复选框', icon: '☑️' },
  { value: FieldType.select, label: '单选', icon: '🎯' },
  { value: FieldType.multi_select, label: '多选', icon: '🎨' },
  { value: FieldType.date, label: '日期', icon: '📅' },
  { value: FieldType.url, label: 'URL', icon: '🔗' },
  { value: FieldType.email, label: '邮箱', icon: '📧' },
  { value: FieldType.phone, label: '电话', icon: '📞' },
  { value: FieldType.attachment, label: '附件', icon: '📎' },
  { value: FieldType.link_to_record, label: '关联记录', icon: '🔗' },
  { value: FieldType.member, label: '成员', icon: '👤' },
  { value: FieldType.created_time, label: '创建时间', icon: '🕐' },
  { value: FieldType.modified_time, label: '修改时间', icon: '🕑' },
  { value: FieldType.created_by, label: '创建人', icon: '👤' },
  { value: FieldType.modified_by, label: '修改人', icon: '👤' },
  { value: FieldType.auto_number, label: '自动编号', icon: '#️⃣' },
  { value: FieldType.formula, label: '公式', icon: 'ƒ' },
  { value: FieldType.lookup, label: '查找引用', icon: '🔍' },
  { value: FieldType.barcode, label: '条形码', icon: '📊' },
];

/**
 * 字段配置弹窗组件
 */
export const FieldConfigModal: React.FC<FieldConfigModalProps> = ({
  field,
  isOpen,
  onClose,
  onSave,
  onDelete,
}) => {
  const [editedField, setEditedField] = useState<FieldConfig>(field);
  const [showTypeWarning, setShowTypeWarning] = useState(false);

  if (!isOpen) return null;

  const handleTypeChange = (newType: FieldType) => {
    if (newType !== editedField.type) {
      setShowTypeWarning(true);
    }
    setEditedField({ ...editedField, type: newType, props: {} });
  };

  const handleSave = () => {
    onSave(editedField);
    onClose();
  };

  const handleAddOption = () => {
    const options = (editedField.props?.options || []) as SelectOption[];
    const newOption: SelectOption = {
      id: `opt_${Date.now()}`,
      name: `选项 ${options.length + 1}`,
      color: '#e2e8f0',
    };
    setEditedField({
      ...editedField,
      props: { ...editedField.props, options: [...options, newOption] },
    });
  };

  const handleUpdateOption = (index: number, updates: Partial<SelectOption>) => {
    const options = [...((editedField.props?.options || []) as SelectOption[])];
    options[index] = { ...options[index], ...updates };
    setEditedField({
      ...editedField,
      props: { ...editedField.props, options },
    });
  };

  const handleDeleteOption = (index: number) => {
    const options = [...((editedField.props?.options || []) as SelectOption[])];
    options.splice(index, 1);
    setEditedField({
      ...editedField,
      props: { ...editedField.props, options },
    });
  };

  const renderFieldTypeConfig = () => {
    switch (editedField.type) {
      case FieldType.select:
      case FieldType.multi_select:
        return (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              选项配置
            </label>
            {((editedField.props?.options || []) as SelectOption[]).map((option, index) => (
              <div key={option.id} className="flex items-center gap-2">
                <input
                  type="color"
                  value={option.color || '#e2e8f0'}
                  onChange={(e) => handleUpdateOption(index, { color: e.target.value })}
                  className="w-8 h-8 rounded border border-slate-300"
                />
                <input
                  type="text"
                  value={option.name}
                  onChange={(e) => handleUpdateOption(index, { name: e.target.value })}
                  className="flex-1 px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="选项名称"
                />
                <button
                  onClick={() => handleDeleteOption(index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
            <button
              onClick={handleAddOption}
              className="w-full px-3 py-2 border-2 border-dashed border-slate-300 rounded text-slate-600 hover:border-blue-500 hover:text-blue-600"
            >
              + 添加选项
            </button>
          </div>
        );

      case FieldType.number:
      case FieldType.currency:
      case FieldType.percent:
        return (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              小数位数
            </label>
            <input
              type="number"
              min="0"
              max="10"
              value={editedField.props?.precision || 2}
              onChange={(e) =>
                setEditedField({
                  ...editedField,
                  props: { ...editedField.props, precision: parseInt(e.target.value) },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {editedField.type === FieldType.currency && (
              <>
                <label className="block text-sm font-medium text-slate-700 mt-4">
                  货币符号
                </label>
                <input
                  type="text"
                  value={editedField.props?.symbol || '¥'}
                  onChange={(e) =>
                    setEditedField({
                      ...editedField,
                      props: { ...editedField.props, symbol: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </>
            )}
          </div>
        );

      case FieldType.rating:
        return (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              最大评分
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={editedField.props?.max || 5}
              onChange={(e) =>
                setEditedField({
                  ...editedField,
                  props: { ...editedField.props, max: parseInt(e.target.value) },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        );

      case FieldType.auto_number:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                前缀
              </label>
              <input
                type="text"
                value={editedField.props?.prefix || ''}
                onChange={(e) =>
                  setEditedField({
                    ...editedField,
                    props: { ...editedField.props, prefix: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="例如: NO-"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">
                位数
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={editedField.props?.digits || 4}
                onChange={(e) =>
                  setEditedField({
                    ...editedField,
                    props: { ...editedField.props, digits: parseInt(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">
                后缀
              </label>
              <input
                type="text"
                value={editedField.props?.suffix || ''}
                onChange={(e) =>
                  setEditedField({
                    ...editedField,
                    props: { ...editedField.props, suffix: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="例如: -2024"
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">字段配置</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 内容 */}
        <div className="p-6 space-y-6">
          {/* 字段名称 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              字段名称
            </label>
            <input
              type="text"
              value={editedField.name}
              onChange={(e) => setEditedField({ ...editedField, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入字段名称"
            />
          </div>

          {/* 字段类型 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              字段类型
            </label>
            <div className="grid grid-cols-3 gap-2">
              {FIELD_TYPE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleTypeChange(option.value)}
                  className={`flex items-center gap-2 px-3 py-2 border rounded text-sm ${
                    editedField.type === option.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-300 hover:border-blue-300'
                  }`}
                >
                  <span>{option.icon}</span>
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 类型转换警告 */}
          {showTypeWarning && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
              <div className="flex items-start gap-2">
                <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-yellow-800">
                    字段类型转换警告
                  </p>
                  <p className="text-sm text-yellow-700 mt-1">
                    转换字段类型后，该字段的所有现有数据将被清空。此操作不可撤销。
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 字段类型特定配置 */}
          {renderFieldTypeConfig()}

          {/* 必填选项 */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="required"
              checked={editedField.required || false}
              onChange={(e) => setEditedField({ ...editedField, required: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-blue-600"
            />
            <label htmlFor="required" className="text-sm text-slate-700">
              必填字段
            </label>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-between p-6 border-t border-slate-200">
          <div>
            {onDelete && (
              <button
                onClick={onDelete}
                className="px-4 py-2 text-red-600 hover:bg-red-50 rounded"
              >
                删除字段
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded hover:bg-slate-50"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
