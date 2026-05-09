import { useQuery } from '@tanstack/react-query';
import { recordsApi } from '@/lib/api';
import type { FieldConfig } from '@/types/field.types';

/**
 * 将后端字段格式转换为前端字段格式
 */
function convertApiFieldToFrontend(apiField: any): FieldConfig {
  return {
    id: apiField.id,
    name: apiField.name,
    type: apiField.type,
    props: apiField.props || {},
    required: false, // TODO: 从后端获取 required 信息
  };
}

/**
 * useTableRecords Hook
 *
 * 获取表格的记录数据和字段元数据
 *
 * @param tableId - 表格 ID
 * @param viewId - 可选的视图 ID（用于应用过滤和排序）
 * @param page - 页码（默认 1）
 * @param pageSize - 每页数量（默认 20）
 */
export function useTableRecords(
  tableId: string,
  viewId?: string,
  page = 1,
  pageSize = 20
) {
  const queryKey = ['tableRecords', tableId, viewId, page, pageSize];

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await recordsApi.getRecords({
        tableId,
        viewId,
        page,
        pageSize,
        includeDeleted: false,
      });

      // 从第一条记录中提取字段元数据
      const fields =
        response.records.length > 0 && response.records[0]._fields
          ? response.records[0]._fields.map(convertApiFieldToFrontend)
          : [];

      // 转换记录数据格式：从 { data, _fields } 转换为纯 data 对象
      const records = response.records.map((record) => ({
        id: record.id,
        ...record.data, // 展开数据（Key 是 field_id）
        // 保留元数据以便调试
        _meta: {
          id: record.id,
          createdBy: record.createdBy,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
        },
      }));

      return {
        fields,
        records,
        total: response.total,
        page: response.page,
        pageSize: response.pageSize,
        totalPages: response.totalPages,
      };
    },
    enabled: !!tableId, // 只有在 tableId 存在时才执行查询
    staleTime: 5000, // 5 秒内数据视为新鲜
    refetchOnWindowFocus: false, // 窗口聚焦时不自动重新获取
  });

  return query;
}
