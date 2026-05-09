import { useState } from 'react';
import {
  Clock,
  Table,
  Kanban,
  Calendar,
  Image,
  FileText,
  ChevronLeft,
  ChevronRight,
  Settings,
  Home,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

const navItems: NavItem[] = [
  { id: 'recent', label: '最近访问', icon: Clock },
  { id: 'workspace', label: '工作空间', icon: Home },
  { id: 'tables', label: '表格列表', icon: Table, badge: 12 },
];

interface SidebarProps {
  className?: string;
}

/**
 * 侧边栏 - 精致生产力工具风格
 * 设计细节：
 * - 固定宽度 240px（展开）/ 60px（收起）
 * - bg-slate-50 背景
 * - 极细边框 border-slate-200
 * - hover:bg-slate-100 悬浮效果
 */
export function Sidebar({ className }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        'flex flex-col border-r border-slate-200 bg-slate-50/50 transition-all duration-200 ease-in-out',
        collapsed ? 'w-[60px]' : 'w-[240px]',
        className
      )}
    >
      {/* 导航区域 */}
      <div className="flex-1 overflow-y-auto py-3">
        {/* 主导航项 */}
        <div className="space-y-0.5 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-150',
                  'text-slate-700 hover:text-slate-900 hover:bg-slate-100',
                  'active:bg-slate-200'
                )}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left truncate">{item.label}</span>
                    {item.badge && (
                      <span className="ml-auto flex-shrink-0 text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* 分隔线 */}
        {!collapsed && (
          <div className="my-3 px-3">
            <div className="h-px bg-slate-200" />
          </div>
        )}

        {/* 表格列表 */}
        {!collapsed && (
          <div className="px-3 space-y-0.5">
            <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">
              表格
            </div>
            <SidebarItem
              icon={Table}
              label="客户管理"
              active
            />
            <SidebarItem icon={Kanban} label="任务跟踪" />
            <SidebarItem icon={Calendar} label="日程安排" />
            <SidebarItem icon={Image} label="图片库" />
            <SidebarItem icon={FileText} label="表单收集" />
          </div>
        )}
      </div>

      {/* 底部：收起按钮和用户信息 */}
      <div className="border-t border-slate-200 p-3">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-150',
            'text-slate-700 hover:text-slate-900 hover:bg-slate-100 mb-2',
            'active:bg-slate-200'
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4 mx-auto" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span className="flex-1 text-left">收起侧边栏</span>
            </>
          )}
        </button>

        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-100 cursor-pointer transition-colors duration-150">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-sm font-semibold text-white shadow-sm flex-shrink-0">
              JD
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-slate-900 truncate">John Doe</div>
              <div className="text-xs text-slate-500 truncate">
                john@example.com
              </div>
            </div>
            <Settings className="h-4 w-4 text-slate-400 flex-shrink-0" />
          </div>
        )}
      </div>
    </aside>
  );
}

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
}

function SidebarItem({ icon: Icon, label, active }: SidebarItemProps) {
  return (
    <button
      className={cn(
        'w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-150',
        active
          ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
          : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
      )}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      <span className="flex-1 text-left truncate">{label}</span>
    </button>
  );
}
