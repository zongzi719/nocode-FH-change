import { apiClient } from './client';
import type {
  RecordsListResponse,
  FetchRecordsParams,
  ApiRecord,
} from './types';

/**
 * Records API
 */
export const recordsApi = {
  /**
   * 获取记录列表
   * GET /tables/:tableId/records
   */
  async getRecords(params: FetchRecordsParams): Promise<RecordsListResponse> {
    const { tableId, viewId, page = 1, pageSize = 20, includeDeleted = false } = params;

    const response = await apiClient.get<RecordsListResponse>(
      `/tables/${tableId}/records`,
      {
        params: {
          viewId,
          page,
          pageSize,
          includeDeleted,
        },
      }
    );

    return response.data;
  },

  /**
   * 获取单条记录
   * GET /tables/:tableId/records/:id
   */
  async getRecord(tableId: string, recordId: string): Promise<ApiRecord> {
    const response = await apiClient.get<ApiRecord>(
      `/tables/${tableId}/records/${recordId}`
    );

    return response.data;
  },

  /**
   * 创建记录
   * POST /tables/:tableId/records
   */
  async createRecord(
    tableId: string,
    data: Record<string, any>
  ): Promise<ApiRecord> {
    const response = await apiClient.post<ApiRecord>(
      `/tables/${tableId}/records`,
      { tableId, data }
    );

    return response.data;
  },

  /**
   * 更新记录
   * PUT /tables/:tableId/records/:id
   */
  async updateRecord(
    tableId: string,
    recordId: string,
    data: Record<string, any>
  ): Promise<ApiRecord> {
    const response = await apiClient.put<ApiRecord>(
      `/tables/${tableId}/records/${recordId}`,
      { data }
    );

    return response.data;
  },

  /**
   * 删除记录
   * DELETE /tables/:tableId/records/:id
   */
  async deleteRecord(
    tableId: string,
    recordId: string,
    permanent = false
  ): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(
      `/tables/${tableId}/records/${recordId}`,
      {
        params: { permanent },
      }
    );

    return response.data;
  },

  /**
   * 批量删除记录
   * DELETE /tables/:tableId/records/batch
   */
  async deleteRecords(
    tableId: string,
    recordIds: string[],
    permanent = false
  ): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(
      `/tables/${tableId}/records/batch`,
      {
        params: {
          ids: recordIds.join(','),
          permanent: permanent.toString(),
        },
      }
    );

    return response.data;
  },
};
