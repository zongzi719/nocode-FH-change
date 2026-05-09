import { useMutation, useQueryClient } from '@tanstack/react-query';
import { recordsApi } from '@/lib/api/records';
import { useCollaborationSync } from './useCollaboration';
import { useCollaboration } from '@/contexts/CollaborationContext';

export const useRecordMutation = (tableId: string) => {
  const queryClient = useQueryClient();
  const { broadcastDataUpdate, broadcastRowAdd, broadcastRowDelete } =
    useCollaborationSync(tableId);
  const { currentUser } = useCollaboration();

  // 创建记录
  const createMutation = useMutation({
    mutationFn: async (data: Record<string, any>) => {
      const result = await recordsApi.createRecord(tableId, data);

      // 广播添加行事件
      broadcastRowAdd(result);

      return result;
    },
    onSuccess: (newRecord) => {
      // 使查询缓存失效，触发重新获取
      queryClient.invalidateQueries({
        queryKey: ['tableRecords', tableId],
      });
    },
  });

  // 更新记录
  const updateMutation = useMutation({
    mutationFn: async ({
      recordId,
      data,
    }: {
      recordId: string;
      data: Record<string, any>;
    }) => {
      const result = await recordsApi.updateRecord(tableId, recordId, data);

      // 广播数据更新事件
      broadcastDataUpdate(recordId, data);

      return result;
    },
    onSuccess: (updatedRecord) => {
      // 更新缓存中的具体记录
      queryClient.setQueryData(
        ['tableRecords', tableId],
        (oldData: any) => {
          if (!oldData?.records) return oldData;

          return {
            ...oldData,
            records: oldData.records.map((record: any) =>
              record.id === updatedRecord.id ? updatedRecord : record
            ),
          };
        }
      );
    },
  });

  // 删除单条记录
  const deleteMutation = useMutation({
    mutationFn: async (recordId: string) => {
      const result = await recordsApi.deleteRecord(tableId, recordId);

      // 广播删除事件
      broadcastRowDelete([recordId]);

      return result;
    },
    onSuccess: () => {
      // 使查询缓存失效
      queryClient.invalidateQueries({
        queryKey: ['tableRecords', tableId],
      });
    },
  });

  // 批量删除记录
  const deleteManyMutation = useMutation({
    mutationFn: async (recordIds: string[]) => {
      const result = await recordsApi.deleteRecords(tableId, recordIds);

      // 广播删除事件
      broadcastRowDelete(recordIds);

      return result;
    },
    onSuccess: () => {
      // 使查询缓存失效
      queryClient.invalidateQueries({
        queryKey: ['tableRecords', tableId],
      });
    },
  });

  return {
    createRecord: createMutation.mutateAsync,
    updateRecord: updateMutation.mutateAsync,
    deleteRecord: deleteMutation.mutateAsync,
    deleteRecords: deleteManyMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending || deleteManyMutation.isPending,
  };
};
