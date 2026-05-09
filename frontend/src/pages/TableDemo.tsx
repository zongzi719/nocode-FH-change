import React from 'react';
import { DataTable } from '@/components/table';
import { FieldType } from '@/types/field.types';

/**
 * DataTable 组件演示页面
 */
export const TableDemo: React.FC = () => {
  // 模拟字段配置
  const fields = [
    {
      id: 'fld_1',
      name: '客户姓名',
      type: FieldType.text,
      required: true,
    },
    {
      id: 'fld_2',
      name: '合同金额',
      type: FieldType.currency,
      props: {
        precision: 2,
        symbol: '¥',
      },
    },
    {
      id: 'fld_3',
      name: '完成度',
      type: FieldType.percent,
      props: {
        precision: 1,
      },
    },
    {
      id: 'fld_4',
      name: '状态',
      type: FieldType.select,
      props: {
        options: [
          { id: 'opt_1', name: '进行中', color: 'blue' },
          { id: 'opt_2', name: '已完成', color: 'green' },
          { id: 'opt_3', name: '待处理', color: 'yellow' },
          { id: 'opt_4', name: '已取消', color: 'red' },
        ],
      },
    },
    {
      id: 'fld_5',
      name: '创建时间',
      type: FieldType.date,
      props: {
        dateFormat: 'yyyy-MM-dd',
        includeTime: false,
      },
    },
    {
      id: 'fld_6',
      name: '数量',
      type: FieldType.number,
      props: {
        precision: 0,
      },
    },
  ];

  // 模拟记录数据
  const records = [
    {
      fld_1: '张三',
      fld_2: 15800.5,
      fld_3: 75.5,
      fld_4: 'opt_1',
      fld_5: '2024-01-15',
      fld_6: 1234,
    },
    {
      fld_1: '李四',
      fld_2: 25600.0,
      fld_3: 100.0,
      fld_4: 'opt_2',
      fld_5: '2024-02-20',
      fld_6: 5678,
    },
    {
      fld_1: '王五',
      fld_2: null,
      fld_3: 0,
      fld_4: 'opt_3',
      fld_5: '2024-03-10',
      fld_6: 9012,
    },
    {
      fld_1: '赵六',
      fld_2: 9999.99,
      fld_3: 50.0,
      fld_4: 'opt_4',
      fld_5: '2024-04-05',
      fld_6: 3456,
    },
    {
      fld_1: '', // 空值测试
      fld_2: 1234567.89,
      fld_3: null,
      fld_4: null,
      fld_5: null,
      fld_6: 0,
    },
  ];

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 页面标题 */}
      <div className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
              动态单元格渲染引擎演示
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              展示多种字段类型的单元格渲染效果
            </p>
          </div>
        </div>
      </div>

      {/* 表格内容区域 */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          {/* DataTable 演示 */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
            <DataTable fields={fields} records={records} bordered={true} />
          </div>

          {/* 特性说明 */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="font-semibold text-slate-900 mb-2">NumberCell</h3>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>✓ 右对齐（text-right）</li>
                <li>✓ Font-mono 字体</li>
                <li>✓ 千分位分割（1,234.56）</li>
                <li>✓ 货币符号支持</li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="font-semibold text-slate-900 mb-2">SelectCell</h3>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>✓ 胶囊状标签样式</li>
                <li>✓ 浅色背景 + 深色文字</li>
                <li>✓ 12 种颜色映射</li>
                <li>✓ 动态颜色配置</li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="font-semibold text-slate-900 mb-2">DateCell</h3>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>✓ Calendar 图标</li>
                <li>✓ date-fns 格式化</li>
                <li>✓ 可配置日期格式</li>
                <li>✓ 时间支持（可选）</li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="font-semibold text-slate-900 mb-2">TextCell</h3>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>✓ 左对齐简洁展示</li>
                <li>✓ 文本截断（truncate）</li>
                <li>✓ 空状态处理</li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="font-semibold text-slate-900 mb-2">交互体验</h3>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>✓ Hover 高亮效果</li>
                <li>✓ Focus 微弱蓝色外框</li>
                <li>✓ 斑马纹背景</li>
                <li>✓ 平滑过渡动画</li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="font-semibold text-slate-900 mb-2">空状态处理</h3>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>✓ 显示微弱横线（—）</li>
                <li>✓ 不显示 null/undefined</li>
                <li>✓ 统一的空值视觉</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
