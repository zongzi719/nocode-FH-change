import { useMutation, useQueryClient } from '@tanstack/react-query';
import { recordsApi } from '@/lib/api';

/**
 * useUpdateRecord Hook
 *
 * 用于更新记录的字段值，支持乐观更新
 *
 * @param tableId - 表格 ID
 * @param recordId - 记录 ID
 */
export function useUpdateRecord(tableId: string, recordId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    // mutation 函数：调用 API 更新记录
    mutationFn: async (data: Record<string, any>) => {
      return recordsApi.updateRecord(tableId, recordId, data);
    },

    // 乐观更新：在请求发送前立即更新 UI
    onMutate: async (newData) => {
      // 取消正在进行的查询，避免覆盖我们的乐观更新
      await queryClient.cancelQueries({ queryKey: ['tableRecords', tableId] });

      // 保存之前的快照，以便在出错时回滚
      const previousData = queryClient.getQueryData(['tableRecords', tableId]);

      // 乐观更新：直接修改缓存中的数据
      queryClient.setQueryData(['tableRecords', tableId], (old: any) => {
        if (!old) return old;

        return {
          ...old,
          records: old.records.map((record: any) => {
            // 如果是当前正在编辑的记录，更新其数据
            if (record.id === recordId || record._meta?.id === recordId) {
              return {
                ...record,
                ...newData, // 更新字段值
              };
            }
            return record;
          }),
        };
      });

      // 返回快照，以便 onError 时回滚
      return { previousData };
    },

    // 如果请求失败，回滚到之前的状态
    onError: (err, variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['tableRecords', tableId], context.previousData);
      }
      console.error('更新记录失败:', err);
    },

    // 无论是成功还是失败，都重新获取数据以确保一致性
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tableRecords', tableId] });
    },
  });

  return mutation;
}
