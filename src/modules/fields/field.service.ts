import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFieldDto, UpdateFieldDto } from './dto/field.dto';

/**
 * 字段服务
 * 处理字段的业务逻辑
 */
@Injectable()
export class FieldService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 查询表格的所有字段
   */
  async findAll(tableId: string) {
    // 验证表格是否存在
    const table = await this.prisma.table.findUnique({
      where: { id: tableId },
    });

    if (!table) {
      throw new NotFoundException(`表格 ${tableId} 不存在`);
    }

    // 查询字段列表
    const fields = await this.prisma.field.findMany({
      where: { tableId },
      orderBy: { createdAt: 'asc' },
    });

    return fields;
  }

  /**
   * 查询单个字段
   */
  async findOne(tableId: string, fieldId: string) {
    const field = await this.prisma.field.findFirst({
      where: {
        id: fieldId,
        tableId,
      },
    });

    if (!field) {
      throw new NotFoundException(`字段 ${fieldId} 不存在`);
    }

    return field;
  }

  /**
   * 创建字段
   */
  async create(tableId: string, createFieldDto: CreateFieldDto) {
    // 验证表格是否存在
    const table = await this.prisma.table.findUnique({
      where: { id: tableId },
    });

    if (!table) {
      throw new NotFoundException(`表格 ${tableId} 不存在`);
    }

    // 检查字段名是否重复
    const existingField = await this.prisma.field.findFirst({
      where: {
        tableId,
        name: createFieldDto.name,
      },
    });

    if (existingField) {
      throw new BadRequestException(`字段名称 "${createFieldDto.name}" 已存在`);
    }

    // 创建字段
    const field = await this.prisma.field.create({
      data: {
        tableId,
        name: createFieldDto.name,
        type: createFieldDto.type,
        props: createFieldDto.props || {},
        isRequired: createFieldDto.isRequired || false,
        isUnique: createFieldDto.isUnique || false,
        isSystem: false,
      },
    });

    return field;
  }

  /**
   * 更新字段
   */
  async update(tableId: string, fieldId: string, updateFieldDto: UpdateFieldDto) {
    // 查询字段是否存在
    const field = await this.prisma.field.findFirst({
      where: {
        id: fieldId,
        tableId,
      },
    });

    if (!field) {
      throw new NotFoundException(`字段 ${fieldId} 不存在`);
    }

    // 检查是否为系统字段
    if (field.isSystem) {
      throw new BadRequestException('系统字段不能修改');
    }

    // 如果修改了字段名，检查是否重复
    if (updateFieldDto.name && updateFieldDto.name !== field.name) {
      const existingField = await this.prisma.field.findFirst({
        where: {
          tableId,
          name: updateFieldDto.name,
          id: { not: fieldId },
        },
      });

      if (existingField) {
        throw new BadRequestException(`字段名称 "${updateFieldDto.name}" 已存在`);
      }
    }

    // 如果修改了字段类型，清空该字段在所有记录中的值
    if (updateFieldDto.type && updateFieldDto.type !== field.type) {
      await this.clearFieldData(tableId, fieldId);
    }

    // 更新字段
    const updatedField = await this.prisma.field.update({
      where: { id: fieldId },
      data: {
        name: updateFieldDto.name,
        type: updateFieldDto.type,
        props: updateFieldDto.props !== undefined ? updateFieldDto.props : field.props,
        isRequired: updateFieldDto.isRequired !== undefined ? updateFieldDto.isRequired : field.isRequired,
        isUnique: updateFieldDto.isUnique !== undefined ? updateFieldDto.isUnique : field.isUnique,
        updatedAt: new Date(),
      },
    });

    return updatedField;
  }

  /**
   * 删除字段
   */
  async remove(tableId: string, fieldId: string) {
    // 查询字段是否存在
    const field = await this.prisma.field.findFirst({
      where: {
        id: fieldId,
        tableId,
      },
    });

    if (!field) {
      throw new NotFoundException(`字段 ${fieldId} 不存在`);
    }

    // 检查是否为系统字段
    if (field.isSystem) {
      throw new BadRequestException('系统字段不能删除');
    }

    // 清空该字段在所有记录中的值
    await this.clearFieldData(tableId, fieldId);

    // 删除字段
    await this.prisma.field.delete({
      where: { id: fieldId },
    });

    return {
      message: '字段删除成功',
      fieldId,
    };
  }

  /**
   * 清空字段在所有记录中的数据
   * 用于字段类型转换或删除字段时
   */
  private async clearFieldData(tableId: string, fieldId: string) {
    // 获取该表的所有记录
    const records = await this.prisma.record.findMany({
      where: { tableId },
    });

    // 更新每条记录，删除该字段的数据
    for (const record of records) {
      const data = record.data as Record<string, any>;

      // 删除字段数据
      if (data && data[fieldId] !== undefined) {
        delete data[fieldId];

        // 更新记录
        await this.prisma.record.update({
          where: { id: record.id },
          data: {
            data,
            updatedAt: new Date(),
          },
        });
      }
    }
  }

  /**
   * 转换字段类型（会清空该字段的所有数据）
   */
  async convertType(
    tableId: string,
    fieldId: string,
    newType: string,
    newProps?: Record<string, any>,
  ) {
    const field = await this.findOne(tableId, fieldId);

    if (field.isSystem) {
      throw new BadRequestException('系统字段不能转换类型');
    }

    // 清空字段数据
    await this.clearFieldData(tableId, fieldId);

    // 更新字段类型
    const updatedField = await this.prisma.field.update({
      where: { id: fieldId },
      data: {
        type: newType,
        props: newProps || {},
        updatedAt: new Date(),
      },
    });

    return updatedField;
  }
}
