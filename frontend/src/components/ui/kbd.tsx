import { cn } from '@/lib/utils';

interface KbdProps {
  className?: string;
  children: React.ReactNode;
}

/**
 * 键盘快捷键徽章组件
 * 示例：⌘K、⇧⌘P
 */
export function Kbd({ className, children }: KbdProps) {
  return (
    <kbd
      className={cn(
        'inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold',
        'bg-slate-100 text-slate-600',
        'border border-slate-200 rounded shadow-sm',
        'font-mono',
        className
      )}
    >
      {children}
    </kbd>
  );
}
