import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { FieldValidatorService } from './field-validator.service';
import { QueryBuilderService } from './query-builder.service';
import {
  FindRecordsDto,
  CreateRecordDto,
  UpdateRecordDto,
  FindRecordsResponseDto,
} from '../dto/find-records.dto';
import { FieldDefinition, ViewConfig, FieldNotFoundError } from '../types/field.types';

/**
 * 记录服务（核心）
 * 负责多维表格记录的 CRUD 操作
 */
@Injectable()
export class RecordService {
  constructor(
    private prisma: PrismaService,
    private fieldValidator: FieldValidatorService,
    private queryBuilder: QueryBuilderService,
  ) {}

  /**
   * 查询记录列表（元数据驱动）
   *
   * 核心功能：
   * 1. 根据 tableId 获取字段定义
   * 2. 如果提供 viewId，应用视图的过滤和排序
   * 3. 动态构建 JSONB 查询
   * 4. 返回格式化数据（Key 为 field_id）
   */
  async findAll(dto: FindRecordsDto): Promise<FindRecordsResponseDto> {
    const { tableId, viewId, page = 1, pageSize = 20, includeDeleted = false } = dto;

    // 1. 获取字段定义（用于验证和格式化输出）
    const fields = await this.getFieldsByTableId(tableId);

    // 2. 暂时忽略viewId、filter和sort，使用简单查询
    // TODO: 实现filter和sort功能

    // 3. 构建查询参数
    const where: any = {
      tableId,
      isDeleted: includeDeleted ? undefined : false,
    };

    // 4. 查询总数
    const total = await this.prisma.record.count({ where });

    // 5. 执行查询（使用简单的Prisma查询）
    const records = await this.prisma.record.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    });

    // 6. 格式化输出
    const formattedRecords = records.map((record: any) =>
      this.formatRecordForResponse(record, fields),
    );

    return {
      records: formattedRecords,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /**
   * 查询单条记录
   */
  async findOne(id: string, tableId: string) {
    const record = await this.prisma.record.findFirst({
      where: { id, tableId, isDeleted: false },
    });

    if (!record) {
      throw new NotFoundException(`Record not found: ${id}`);
    }

    const fields = await this.getFieldsByTableId(tableId);
    return this.formatRecordForResponse(record, fields);
  }

  /**
   * 创建记录
   *
   * 核心功能：
   * 1. 根据 Fields 表验证数据
   * 2. 确保 fieldId 有效
   * 3. 写入 Records.data（JSONB）
   */
  async create(dto: CreateRecordDto) {
    const { tableId, data, createdBy } = dto;

    // 1. 获取字段定义
    const fields = await this.getFieldsByTableId(tableId);

    // 2. 验证数据（包括字段存在性、类型校验、必填检查）
    try {
      this.fieldValidator.validateRecordData(data, fields);
    } catch (error) {
      if (error instanceof FieldNotFoundError) {
        throw new BadRequestException(`Field not found: ${error.fieldId}`);
      }
      throw new BadRequestException(error.message);
    }

    // 3. 创建记录
    const record = await this.prisma.record.create({
      data: {
        tableId,
        data,
        createdBy: createdBy || 'system',
      },
    });

    // 4. 返回格式化数据
    return this.formatRecordForResponse(record, fields);
  }

  /**
   * 更新记录
   *
   * 核心功能：
   * 1. 验证数据
   * 2. 部分更新（只更新提供的字段）
   * 3. 自动设置 updatedBy 和 updatedAt
   */
  async update(id: string, dto: UpdateRecordDto) {
    const { data, updatedBy } = dto;

    // 1. 查询现有记录
    const existingRecord = await this.prisma.record.findUnique({
      where: { id },
    });

    if (!existingRecord || existingRecord.isDeleted) {
      throw new NotFoundException(`Record not found: ${id}`);
    }

    // 2. 获取字段定义
    const fields = await this.getFieldsByTableId(existingRecord.tableId);

    // 3. 验证数据
    try {
      this.fieldValidator.validateRecordData(data, fields);
    } catch (error) {
      if (error instanceof FieldNotFoundError) {
        throw new BadRequestException(`Field not found: ${error.fieldId}`);
      }
      throw new BadRequestException(error.message);
    }

    // 4. 合并数据（部分更新）
    const mergedData = {
      ...(existingRecord.data as Record<string, any> || {}),
      ...data,
    };

    // 5. 更新记录
    const updateData: any = {
      data: mergedData,
    };

    // 只有当提供了有效的 updatedBy UUID 时才更新
    if (updatedBy) {
      updateData.updatedBy = updatedBy;
    }

    const updatedRecord = await this.prisma.record.update({
      where: { id },
      data: updateData,
    });

    // 6. 返回格式化数据
    return this.formatRecordForResponse(updatedRecord, fields);
  }

  /**
   * 删除记录（软删除或永久删除）
   */
  async remove(id: string, permanent = false) {
    const record = await this.prisma.record.findUnique({
      where: { id },
    });

    if (!record) {
      throw new NotFoundException(`Record not found: ${id}`);
    }

    if (permanent) {
      // 永久删除
      await this.prisma.record.delete({
        where: { id },
      });
    } else {
      // 软删除
      await this.prisma.record.update({
        where: { id },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
        },
      });
    }

    return { success: true, message: permanent ? 'Record permanently deleted' : 'Record deleted' };
  }

  /**
   * 批量删除记录
   */
  async removeMany(tableId: string, ids: string[], permanent = false) {
    if (permanent) {
      await this.prisma.record.deleteMany({
        where: {
          id: { in: ids },
          tableId, // 安全验证：确保只能删除属于指定表格的记录
        },
      });
    } else {
      await this.prisma.record.updateMany({
        where: {
          id: { in: ids },
          tableId, // 安全验证：确保只能删除属于指定表格的记录
        },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
        },
      });
    }

    return {
      success: true,
      message: permanent ? 'Records permanently deleted' : 'Records deleted',
      count: ids.length,
    };
  }

  /**
   * 获取表格的所有字段定义
   */
  private async getFieldsByTableId(tableId: string): Promise<FieldDefinition[]> {
    const fields = await this.prisma.field.findMany({
      where: { tableId },
      orderBy: { orderPosition: 'asc' },
    });

    return fields as any;
  }

  /**
   * 获取视图配置
   */
  private async getViewById(viewId: string, tableId: string): Promise<ViewConfig> {
    const view = await this.prisma.view.findFirst({
      where: { id: viewId, tableId },
    });

    if (!view) {
      throw new NotFoundException(`View not found: ${viewId}`);
    }

    return view as any;
  }

  /**
   * 统计记录数量
   */
  private async countRecords(
    tableId: string,
    filterConfig?: any,
    includeDeleted = false,
  ): Promise<number> {
    // 如果没有过滤条件，使用简单的 count
    if (!filterConfig) {
      return this.prisma.record.count({
        where: {
          tableId,
          isDeleted: includeDeleted ? undefined : false,
        },
      });
    }

    // 如果有过滤条件，使用原始 SQL 查询
    const whereClause = this.queryBuilder.buildWhereClause(filterConfig);
    const { query, params } = this.queryBuilder.buildRawQuery(
      tableId,
      filterConfig,
      undefined,
      1,
      1, // LIMIT 1 用于 COUNT
    );

    // 将查询改为 COUNT
    const countQuery = `SELECT COUNT(*) as count FROM (${query.replace(
      `SELECT *`,
      `SELECT id`,
    )}) as subquery`;

    const result = await this.prisma.$queryRawUnsafe(
      countQuery,
      ...params,
    ) as Array<{ count: bigint }>;

    return Number(result[0].count);
  }

  /**
   * 格式化记录用于响应
   *
   * 关键点：
   * - 返回的 JSON 中，Key 必须是 field_id（不是 field_name）
   * - 添加字段元数据（名称、类型等）方便前端渲染
   */
  private formatRecordForResponse(record: any, fields: FieldDefinition[]) {
    const fieldMap = new Map(fields.map(f => [f.id, f]));

    return {
      id: record.id,
      tableId: record.table_id,
      data: record.data, // ⭐ Key 是 field_id（如 fld_123）
      _fields: fields.map(field => ({
        // ⭐ 额外提供字段元数据，方便前端渲染
        id: field.id,
        name: field.name,
        type: field.type,
        props: field.props,
      })),
      createdBy: record.created_by,
      createdAt: record.created_at,
      updatedBy: record.updated_by,
      updatedAt: record.updated_at,
    };
  }

  /**
   * 导出记录（用于 Excel 导出等场景）
   */
  async exportRecords(tableId: string, viewId?: string) {
    const { records } = await this.findAll({ tableId, viewId, page: 1, pageSize: 10000 });

    const fields = await this.getFieldsByTableId(tableId);

    // 转换为表格格式（行 × 列）
    const headers = fields.map(f => ({ id: f.id, name: f.name, type: f.type }));
    const rows = records.map(record => {
      const row: any = {};
      for (const field of fields) {
        const value = record.data[field.id];

        // 根据字段类型格式化值
        if (field.type === 'link_to_record' && value?.previews) {
          // 关联字段：显示预览标题
          row[field.id] = value.previews.map((p: any) => p.title).join(', ');
        } else if (field.type === 'multi_select' && Array.isArray(value)) {
          // 多选字段：显示选项名称
          const options = field.props.options || [];
          row[field.id] = value
            .map((optId: string) => options.find((o: any) => o.id === optId)?.name)
            .join(', ');
        } else if (field.type === 'select' && value) {
          // 单选字段：显示选项名称
          const options = field.props.options || [];
          const option = options.find((o: any) => o.id === value);
          row[field.id] = option?.name || value;
        } else {
          row[field.id] = value;
        }
      }
      return row;
    });

    return { headers, rows };
  }
}
