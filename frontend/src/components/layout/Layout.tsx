import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Toolbar } from './Toolbar';
import { cn } from '@/lib/utils';

interface LayoutProps {
  className?: string;
}

/**
 * 主应用布局 - 精致生产力工具风格
 * - Header: bg-white + border-slate-200
 * - Sidebar: bg-slate-50/50 + border-slate-200 (固定宽度 240px)
 * - Main Area: bg-white
 */
export function Layout({ className }: LayoutProps) {
  return (
    <div className={cn('min-h-screen bg-slate-50', className)}>
      {/* 顶部栏 - 白色背景 */}
      <Header />

      {/* 主体区域 */}
      <div className="flex">
        {/* 侧边栏 - Slate 色系背景 */}
        <Sidebar />

        {/* 内容区域 - 白色背景 */}
        <div className="flex-1 flex flex-col min-w-0 bg-white">
          {/* 二级工具栏 */}
          <Toolbar />

          {/* 页面内容 */}
          <main className="flex-1 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
