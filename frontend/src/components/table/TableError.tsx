import React from 'react';

/**
 * TableError 组件
 * 用于在表格数据加载失败时显示错误信息
 */
export const TableError: React.FC<{
  error: Error;
  onRetry?: () => void;
}> = ({ error, onRetry }) => {
  return (
    <div className="w-full border border-red-200 rounded-lg bg-red-50 p-12">
      <div className="flex flex-col items-center justify-center gap-4">
        {/* 错误图标 */}
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
          <svg
            className="w-8 h-8 text-red-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        {/* 错误标题 */}
        <h3 className="text-lg font-semibold text-red-900">
          数据加载失败
        </h3>

        {/* 错误消息 */}
        <p className="text-sm text-red-700 text-center max-w-md">
          {error.message || '无法连接到服务器，请检查网络连接或稍后重试。'}
        </p>

        {/* 重试按钮 */}
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            重试
          </button>
        )}
      </div>
    </div>
  );
};
