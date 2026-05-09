import { IsString, IsOptional, IsArray, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * 创建表格的 DTO
 */
export class CreateTableDto {
  @ApiProperty({ description: '表格名称' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: '表格描述' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: '表格图标', example: '📊' })
  @IsString()
  @IsOptional()
  icon?: string;

  @ApiPropertyOptional({ description: '是否为系统表格', default: false })
  @IsBoolean()
  @IsOptional()
  isSystem?: boolean = false;

  @ApiPropertyOptional({ description: '工作空间 ID' })
  @IsString()
  @IsOptional()
  workspaceId?: string;

  @ApiPropertyOptional({ description: '创建人 ID' })
  @IsString()
  @IsOptional()
  createdBy?: string;
}

/**
 * 更新表格的 DTO
 */
export class UpdateTableDto {
  @ApiPropertyOptional({ description: '表格名称' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: '表格描述' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: '表格图标', example: '📊' })
  @IsString()
  @IsOptional()
  icon?: string;
}

/**
 * 表格响应 DTO
 */
export class TableDto {
  @ApiProperty({ description: '表格 ID' })
  id: string;

  @ApiProperty({ description: '表格名称' })
  name: string;

  @ApiPropertyOptional({ description: '表格描述' })
  description?: string;

  @ApiPropertyOptional({ description: '表格图标' })
  icon?: string;

  @ApiProperty({ description: '是否为系统表格' })
  isSystem: boolean;

  @ApiProperty({ description: '工作空间 ID' })
  workspaceId: string;

  @ApiProperty({ description: '创建人 ID' })
  createdBy: string;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  updatedAt: Date;

  @ApiProperty({ description: '字段列表', type: 'object', isArray: true })
  fields?: any[];
}
