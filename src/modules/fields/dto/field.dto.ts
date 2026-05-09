import { IsString, IsOptional, IsBoolean, IsArray, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * 字段类型枚举
 */
export enum FieldType {
  TEXT = 'text',
  NUMBER = 'number',
  CURRENCY = 'currency',
  SELECT = 'select',
  MULTI_SELECT = 'multiSelect',
  DATE = 'date',
  DATETIME = 'datetime',
  CHECKBOX = 'checkbox',
  URL = 'url',
  EMAIL = 'email',
  PHONE = 'phone',
  FILE = 'file',
  IMAGE = 'image',
  LINK_TO_RECORD = 'link_to_record',
  FORMULA = 'formula',
  LOOKUP = 'lookup',
  CREATED_TIME = 'created_time',
  CREATED_BY = 'created_by',
  MODIFIED_TIME = 'modified_time',
  MODIFIED_BY = 'modified_by',
}

/**
 * 创建字段的 DTO
 */
export class CreateFieldDto {
  @ApiProperty({ description: '表格 ID' })
  @IsString()
  tableId: string;

  @ApiProperty({ description: '字段名称', example: '客户��名' })
  @IsString()
  name: string;

  @ApiProperty({
    description: '字段类型',
    enum: FieldType,
    example: FieldType.TEXT
  })
  @IsEnum(FieldType)
  type: FieldType;

  @ApiPropertyOptional({
    description: '字段配置（根据字段类型不同而不同）',
    example: {
      defaultValue: '',
      maxLength: 100
    }
  })
  @IsOptional()
  props?: Record<string, any>;

  @ApiPropertyOptional({ description: '是否必填', default: false })
  @IsBoolean()
  @IsOptional()
  isRequired?: boolean = false;

  @ApiPropertyOptional({ description: '是否唯一', default: false })
  @IsBoolean()
  @IsOptional()
  isUnique?: boolean = false;

  @ApiPropertyOptional({ description: '创建人 ID' })
  @IsString()
  @IsOptional()
  createdBy?: string;
}

/**
 * 更新字段的 DTO
 */
export class UpdateFieldDto {
  @ApiPropertyOptional({ description: '字段名称', example: '联系人姓名' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: '字段类型',
    enum: FieldType,
    example: FieldType.TEXT
  })
  @IsEnum(FieldType)
  @IsOptional()
  type?: FieldType;

  @ApiPropertyOptional({
    description: '字段配置',
    example: {
      defaultValue: '未知',
      maxLength: 200
    }
  })
  @IsOptional()
  props?: Record<string, any>;

  @ApiPropertyOptional({ description: '是否必填' })
  @IsBoolean()
  @IsOptional()
  isRequired?: boolean;

  @ApiPropertyOptional({ description: '是否唯一' })
  @IsBoolean()
  @IsOptional()
  isUnique?: boolean;

  @ApiPropertyOptional({ description: '更新人 ID' })
  @IsString()
  @IsOptional()
  updatedBy?: string;
}

/**
 * 字段响应 DTO
 */
export class FieldDto {
  @ApiProperty({ description: '字段 ID' })
  id: string;

  @ApiProperty({ description: '表格 ID' })
  tableId: string;

  @ApiProperty({ description: '字段名称' })
  name: string;

  @ApiProperty({ description: '字段类型', enum: FieldType })
  type: FieldType;

  @ApiProperty({ description: '字段配置' })
  props: Record<string, any>;

  @ApiProperty({ description: '是否必填' })
  isRequired: boolean;

  @ApiProperty({ description: '是否唯一' })
  isUnique: boolean;

  @ApiProperty({ description: '创建人 ID' })
  createdBy: string;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  updatedAt: Date;
}
