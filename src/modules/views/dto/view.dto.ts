import { IsString, IsOptional, IsEnum, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * 视图类型枚举
 */
export enum ViewType {
  TABLE = 'table',
  KANBAN = 'kanban',
  CALENDAR = 'calendar',
  GALLERY = 'gallery',
  FORM = 'form',
  TIMELINE = 'timeline',
  GANTT = 'gantt',
}

/**
 * 创建视图的 DTO
 */
export class CreateViewDto {
  @ApiProperty({ description: '表格 ID' })
  @IsString()
  tableId: string;

  @ApiProperty({ description: '视图名称', example: '全部客户' })
  @IsString()
  name: string;

  @ApiProperty({
    description: '视图类型',
    enum: ViewType,
    example: ViewType.TABLE
  })
  @IsEnum(ViewType)
  type: ViewType;

  @ApiPropertyOptional({
    description: '视图配置（过滤、排序、分组等）',
    example: {
      filter: {
        conjunction: 'and',
        conditions: [
          {
            fieldId: 'fld_123',
            operator: 'contains',
            value: '张'
          }
        ]
      },
      sort: [
        {
          fieldId: 'fld_456',
          order: 'desc'
        }
      ],
      columns: ['fld_123', 'fld_456', 'fld_789']
    }
  })
  @IsOptional()
  props?: Record<string, any>;

  @ApiPropertyOptional({ description: '是否为默认视图', default: false })
  @IsOptional()
  isDefault?: boolean = false;

  @ApiPropertyOptional({ description: '创建人 ID' })
  @IsString()
  @IsOptional()
  createdBy?: string;
}

/**
 * 更新视图的 DTO
 */
export class UpdateViewDto {
  @ApiPropertyOptional({ description: '视图名称', example: '活跃客户' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: '视图配置',
    example: {
      filter: {
        conjunction: 'and',
        conditions: [
          {
            fieldId: 'fld_123',
            operator: 'equals',
            value: '正式客户'
          }
        ]
      }
    }
  })
  @IsOptional()
  props?: Record<string, any>;

  @ApiPropertyOptional({ description: '是否为默认视图' })
  @IsOptional()
  isDefault?: boolean;
}

/**
 * 视图响应 DTO
 */
export class ViewDto {
  @ApiProperty({ description: '视图 ID' })
  id: string;

  @ApiProperty({ description: '表格 ID' })
  tableId: string;

  @ApiProperty({ description: '视图名称' })
  name: string;

  @ApiProperty({ description: '视图类型', enum: ViewType })
  type: ViewType;

  @ApiProperty({ description: '视图配置' })
  props: Record<string, any>;

  @ApiProperty({ description: '是否为默认视图' })
  isDefault: boolean;

  @ApiProperty({ description: '创建人 ID' })
  createdBy: string;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  updatedAt: Date;
}
