/**
 * 后端 API 返回的类型定义
 */

/**
 * 字段元数据（从后端 _fields 字段获取）
 */
export interface ApiField {
  id: string;
  name: string;
  type: string;
  props?: Record<string, any>;
}

/**
 * 单条记录（后端返回格式）
 */
export interface ApiRecord {
  id: string;
  tableId: string;
  data: Record<string, any>; // Key 是 field_id
  _fields?: ApiField[];
  createdBy: string;
  createdAt: string;
  updatedBy?: string;
  updatedAt: string;
}

/**
 * 记录列表响应
 */
export interface RecordsListResponse {
  records: ApiRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * 查询参数
 */
export interface FetchRecordsParams {
  tableId: string;
  viewId?: string;
  page?: number;
  pageSize?: number;
  includeDeleted?: boolean;
}
