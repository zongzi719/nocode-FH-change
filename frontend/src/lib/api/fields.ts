import { apiClient } from './client';
import type { ApiField } from './types';
import type { FieldConfig } from '@/types/field.types';

/**
 * Fields API
 */
export const fieldsApi = {
  /**
   * 获取字段列表
   * GET /tables/:tableId/fields
   */
  async getFields(tableId: string): Promise<ApiField[]> {
    const response = await apiClient.get<ApiField[]>(
      `/tables/${tableId}/fields`
    );

    return response.data;
  },

  /**
   * 获取单个字段
   * GET /tables/:tableId/fields/:id
   */
  async getField(tableId: string, fieldId: string): Promise<ApiField> {
    const response = await apiClient.get<ApiField>(
      `/tables/${tableId}/fields/${fieldId}`
    );

    return response.data;
  },

  /**
   * 创建字段
   * POST /tables/:tableId/fields
   */
  async createField(
    tableId: string,
    field: Omit<FieldConfig, 'id'>
  ): Promise<ApiField> {
    const response = await apiClient.post<ApiField>(
      `/tables/${tableId}/fields`,
      {
        name: field.name,
        type: field.type,
        props: field.props || {},
        isRequired: field.required || false,
      }
    );

    return response.data;
  },

  /**
   * 更新字段
   * PUT /tables/:tableId/fields/:id
   */
  async updateField(
    tableId: string,
    fieldId: string,
    updates: Partial<FieldConfig>
  ): Promise<ApiField> {
    const response = await apiClient.put<ApiField>(
      `/tables/${tableId}/fields/${fieldId}`,
      {
        name: updates.name,
        type: updates.type,
        props: updates.props,
        isRequired: updates.required,
      }
    );

    return response.data;
  },

  /**
   * 删除字段
   * DELETE /tables/:tableId/fields/:id
   */
  async deleteField(
    tableId: string,
    fieldId: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(
      `/tables/${tableId}/fields/${fieldId}`
    );

    return response.data;
  },

  /**
   * 转换字段类型（会清空该字段的所有数据）
   * POST /tables/:tableId/fields/:id/convert
   */
  async convertFieldType(
    tableId: string,
    fieldId: string,
    newType: string,
    newProps?: Record<string, any>
  ): Promise<ApiField> {
    const response = await apiClient.post<ApiField>(
      `/tables/${tableId}/fields/${fieldId}/convert`,
      {
        type: newType,
        props: newProps || {},
      }
    );

    return response.data;
  },
};
