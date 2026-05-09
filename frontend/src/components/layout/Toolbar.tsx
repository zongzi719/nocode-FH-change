import {
  Filter,
  ArrowUpDown,
  Eye,
  MoreHorizontal,
  Plus,
  Table as TableIcon,
  Calendar,
  Image,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ViewType {
  id: string;
  label: string;
  icon: React.ElementType;
}

const viewTypes: ViewType[] = [
  { id: 'table', label: '表格', icon: TableIcon },
  { id: 'kanban', label: '看板', icon: Filter },
  { id: 'calendar', label: '日历', icon: Calendar },
  { id: 'gallery', label: '画廊', icon: Image },
];

interface ToolbarProps {
  className?: string;
  currentView?: string;
  onViewChange?: (viewId: string) => void;
}

/**
 * 二级工具栏 - 飞书/Airtable 风格
 * 设计细节：
 * - 激活视图带蓝色下划线指示器
 * - 淡蓝色背景（可选）
 * - 所有按钮使用 ghost 风格
 */
export function Toolbar({ className, currentView = 'table', onViewChange }: ToolbarProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2',
        className
      )}
    >
      {/* 左侧：视图切换 */}
      <div className="flex items-center gap-3">
        {/* 视图切换器 - 带蓝色下划线指示器 */}
        <div className="flex items-center gap-1">
          {viewTypes.map((view) => {
            const Icon = view.icon;
            const isActive = currentView === view.id;

            return (
              <button
                key={view.id}
                onClick={() => onViewChange?.(view.id)}
                className={cn(
                  'relative flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{view.label}</span>

                {/* 蓝色下划线指示器 */}
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-blue-600 rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* 分隔线 */}
        <div className="h-6 w-px bg-slate-200" />

        {/* Ghost 风格按钮 */}
        <Button variant="ghost" size="sm" className="h-8 gap-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100">
          <Filter className="h-4 w-4" />
          <span>筛选</span>
        </Button>

        <Button variant="ghost" size="sm" className="h-8 gap-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100">
          <ArrowUpDown className="h-4 w-4" />
          <span>排序</span>
        </Button>

        <Button variant="ghost" size="sm" className="h-8 gap-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100">
          <Eye className="h-4 w-4" />
          <span>列</span>
        </Button>
      </div>

      {/* 右侧：操作按钮 */}
      <div className="flex items-center gap-2">
        {/* 颜色设置按钮 */}
        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-600 hover:text-slate-900 hover:bg-slate-100">
          <div className="h-4 w-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 shadow-sm" />
        </Button>

        {/* 更多操作按钮 */}
        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-600 hover:text-slate-900 hover:bg-slate-100">
          <MoreHorizontal className="h-4 w-4" />
        </Button>

        {/* 新建按钮 - 使用主色调 */}
        <Button size="sm" className="h-8 gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
          <Plus className="h-4 w-4" />
          <span>新建记录</span>
        </Button>
      </div>
    </div>
  );
}
