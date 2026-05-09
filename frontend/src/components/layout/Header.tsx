import { Search, Bell, HelpCircle, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { cn } from '@/lib/utils';

interface HeaderProps {
  className?: string;
}

/**
 * 应用顶部栏 - 精致生产力工具风格
 * 设计细节：
 * - Slate色系背景
 * - 精致的搜索框（边框+内凹阴影）
 * - 键盘快捷键徽章
 * - 所有按钮使用ghost风格
 */
export function Header({ className }: HeaderProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full',
        'bg-white border-b border-slate-200',
        className
      )}
    >
      <div className="flex h-14 items-center px-4">
        {/* 左侧：Logo 和面包屑 */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          {/* Logo */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm">
              <span className="text-lg font-bold text-white">B</span>
            </div>
            <span className="font-semibold text-base text-slate-900 hidden sm:inline-block">
              Bitable
            </span>
          </div>

          {/* 面包屑导航 */}
          <nav className="flex items-center gap-2 text-sm text-slate-500 overflow-hidden">
            <a href="#" className="hover:text-slate-900 transition-colors whitespace-nowrap">
              工作空间
            </a>
            <span className="text-slate-300">/</span>
            <a href="#" className="hover:text-slate-900 transition-colors whitespace-nowrap">
              项目管理
            </a>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-medium whitespace-nowrap">任务列表</span>
          </nav>
        </div>

        {/* 中间：精致的搜索框 */}
        <div className="flex-1 max-w-md mx-4 hidden md:block">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <Input
              type="search"
              placeholder="搜索记录..."
              className={cn(
                'w-full h-9 pl-10 pr-12',
                'bg-slate-50 border-slate-200',
                'focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20',
                'placeholder:text-slate-400',
                'transition-all duration-150'
              )}
            />
            {/* ⌘K 快捷键徽章 */}
            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              <Kbd>⌘K</Kbd>
            </div>
          </div>
        </div>

        {/* 右侧：协作头像 + Ghost 风格按钮 */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* 协作头像组 */}
          <div className="flex items-center -space-x-2 mr-3">
            <div className="h-8 w-8 rounded-full border-2 border-white bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-xs font-medium text-white shadow-sm ring-1 ring-slate-100">
              JD
            </div>
            <div className="h-8 w-8 rounded-full border-2 border-white bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-xs font-medium text-white shadow-sm ring-1 ring-slate-100">
              AL
            </div>
            <div className="h-8 w-8 rounded-full border-2 border-white bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-xs font-medium text-white shadow-sm ring-1 ring-slate-100">
              +3
            </div>
          </div>

          {/* 分隔线 */}
          <div className="h-6 w-px bg-slate-200 mx-2" />

          {/* Ghost 风格按钮 */}
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-600 hover:text-slate-900 hover:bg-slate-100">
            <HelpCircle className="h-4 w-4" />
          </Button>

          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-600 hover:text-slate-900 hover:bg-slate-100 relative">
            <Bell className="h-4 w-4" />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
          </Button>

          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-600 hover:text-slate-900 hover:bg-slate-100">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
