import { IsOptional, IsString, IsBoolean, IsInt, Min, IsArray, IsObject, IsDefined } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * 查询记录的 DTO
 */
export class FindRecordsDto {
  @ApiProperty({ description: '表格 ID' })
  @IsString()
  tableId: string;

  @ApiPropertyOptional({ description: '视图 ID（可选，用于应用过滤和排序）' })
  @IsString()
  @IsOptional()
  viewId?: string;

  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsInt()
  @Min(1)
  @IsOptional()
  pageSize?: number = 20;

  @ApiPropertyOptional({ description: '是否包含已删除的记录', default: false })
  @IsBoolean()
  @IsOptional()
  includeDeleted?: boolean = false;

  @ApiPropertyOptional({
    description: '排序字段（格式：field_id:asc 或 field_id:desc）',
    example: ['fld_123:desc', 'fld_456:asc']
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  sort?: string[];
}

/**
 * 查询记录的响应 DTO
 */
export class FindRecordsResponseDto {
  @ApiProperty({ description: '记录列表' })
  records: RecordDto[];

  @ApiProperty({ description: '总记录数' })
  total: number;

  @ApiProperty({ description: '当前页码' })
  page: number;

  @ApiProperty({ description: '每页数量' })
  pageSize: number;

  @ApiProperty({ description: '总页数' })
  totalPages: number;
}

/**
 * 单条记录的 DTO
 */
export class RecordDto {
  @ApiProperty({ description: '记录 ID' })
  id: string;

  @ApiProperty({ description: '表格 ID' })
  tableId: string;

  @ApiProperty({
    description: '记录数据（Key 为 field_id）',
    example: {
      fld_123: '张三',
      fld_456: 15800.50,
      fld_789: {
        ids: ['contact-1', 'contact-2'],
        previews: [
          { id: 'contact-1', title: '张三', avatar: 'https://example.com/avatar1.jpg' }
        ]
      }
    }
  })
  data: Record<string, any>;

  @ApiProperty({
    description: '字段元数据（用于前端渲染）',
    type: 'object',
    isArray: true,
    required: false
  })
  _fields?: any[];

  @ApiProperty({ description: '创建人 ID' })
  createdBy: string;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '更新人 ID', required: false })
  updatedBy?: string;

  @ApiProperty({ description: '更新时间' })
  updatedAt: Date;
}

/**
 * 创建记录的 DTO
 *
 * 📌 重要：所有字段的 Key 必须是 field_id（不是字段名）
 * 📌 数据会根据字段定义进行严格的类型验证
 *
 * 字段类型验证规则：
 * - text: 字符串， maxLength 限制
 * - number/currency: 数字类型，会验证精度
 * - select: 必须是选项列表中的有效 option ID
 * - multiSelect: 必须是选项列表中的有效 option ID 数组
 * - date: 必须是 ISO 8601 格式（如：2024-01-15T10:30:00.000Z）
 * - checkbox: 布尔值
 * - email: 有效的邮箱格式
 * - url: 有效的 URL 格式
 */
export class CreateRecordDto {
  @ApiProperty({ description: '表格 ID' })
  @IsString()
  tableId: string;

  @ApiProperty({
    description: '记录数据（Key 必须是 field_id，值会根据字段类型进行严格验证）',
    example: {
      fld_text_name: '张三',
      fld_number_amount: 15800.50,
      fld_currency_price: 9.99,
      fld_select_status: 'opt_processing',
      fld_multiSelect_tags: ['opt_urgent', 'opt_important'],
      fld_date_deadline: '2024-12-31T23:59:59.000Z',
      fld_checkbox_completed: true,
      fld_email_contact: 'user@example.com',
      fld_url_website: 'https://example.com',
      fld_member_assignees: ['user-123', 'user-456'],
      fld_attachment_files: [
        { id: 'file-1', url: 'https://example.com/file.pdf', name: 'document.pdf' }
      ],
      fld_link_relatedRecord: {
        ids: ['rec-123', 'rec-456'],
        previews: [
          { id: 'rec-123', title: '相关记录1' }
        ]
      }
    },
    required: false
  })
  @IsDefined()
  @IsObject()
  data: Record<string, any>;

  @ApiPropertyOptional({ description: '创��人 ID（通常从认证上下文获取）' })
  @IsString()
  @IsOptional()
  createdBy?: string;
}

/**
 * 更新记录的 DTO
 *
 * 📌 部分更新：只更新提供的字段
 * 📌 数据会根据字段定义进行严格的类型验证
 *
 * 注意事项：
 * - 只需要提供要更新的字段
 * - 未提供的字段保持原值不变
 * - 所有验证规则与 CreateRecordDto 相同
 */
export class UpdateRecordDto {
  @ApiProperty({
    description: '记录数据（Key 必须是 field_id，只包含要更新的字段）',
    example: {
      fld_text_name: '李四',
      fld_number_amount: 20000.00,
      fld_select_status: 'opt_completed'
    }
  })
  @IsDefined()
  @IsObject()
  data: Record<string, any>;

  @ApiPropertyOptional({ description: '更新人 ID（通常从认证上下文获取）' })
  @IsString()
  @IsOptional()
  updatedBy?: string;
}

/**
 * 删除记录的 DTO
 */
export class DeleteRecordDto {
  @ApiPropertyOptional({ description: '是否永久删除（默认软删除）', default: false })
  @IsBoolean()
  @IsOptional()
  permanent?: boolean = false;
}

/**
 * 字段验证错误详情
 */
export class FieldValidationError {
  @ApiProperty({
    description: '字段 ID',
    example: 'fld_amount'
  })
  fieldId: string;

  @ApiProperty({
    description: '字段类型',
    example: 'number',
    enum: ['text', 'number', 'currency', 'select', 'multiSelect', 'date', 'checkbox', 'email', 'url']
  })
  fieldType: string;

  @ApiProperty({
    description: '错误的值',
    example: 'abc'
  })
  value: any;

  @ApiProperty({
    description: '错误消息',
    example: 'Field "订单金额" must be a number'
  })
  message: string;
}

/**
 * 验证错误响应（400 Bad Request）
 */
export class ValidationErrorResponse {
  @ApiProperty({
    description: 'HTTP 状态码',
    example: 400
  })
  statusCode: number;

  @ApiProperty({
    description: '错误类型',
    example: 'Bad Request'
  })
  error: string;

  @ApiProperty({
    description: '错误消息',
    example: 'Field "订单金额" must be a number'
  })
  message: string;

  @ApiPropertyOptional({
    description: '字段验证错误详情（仅在字段验证失败时提供）',
    type: [FieldValidationError],
    example: [
      {
        fieldId: 'fld_amount',
        fieldType: 'number',
        value: 'abc',
        message: 'Field "订单金额" must be a number'
      },
      {
        fieldId: 'fld_status',
        fieldType: 'select',
        value: 'opt_invalid',
        message: 'Field "状态" has invalid option value'
      }
    ]
  })
  fields?: FieldValidationError[];
}
