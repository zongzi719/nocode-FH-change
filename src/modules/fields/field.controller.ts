import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import {
  CreateFieldDto,
  UpdateFieldDto,
  FieldDto,
  FieldType,
} from './dto/field.dto';
import { FieldService } from './field.service';

/**
 * 字段控制器
 * 处理表格字段的 HTTP 请求
 */
@ApiTags('fields')
@Controller('tables/:tableId/fields')
export class FieldController {
  constructor(private readonly fieldService: FieldService) {}

  /**
   * 查询字段列表
   *
   * GET /tables/:tableId/fields
   */
  @Get()
  @ApiOperation({
    summary: '查询字段列表',
    description: '获取指定表格的所有字段定义'
  })
  @ApiParam({
    name: 'tableId',
    description: '表格 ID',
    example: 'table-123',
    type: String
  })
  @ApiResponse({
    status: 200,
    description: '成功返回字段列表',
    schema: {
      example: {
        fields: [
          {
            id: 'fld_123',
            tableId: 'table-123',
            name: '客户姓名',
            type: 'text',
            props: { maxLength: 100 },
            isRequired: true,
            isUnique: false,
            createdBy: 'user-789',
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z'
          },
          {
            id: 'fld_456',
            tableId: 'table-123',
            name: '订单金额',
            type: 'currency',
            props: {
              precision: 2,
              symbol: '¥',
              defaultValue: 0
            },
            isRequired: false,
            isUnique: false,
            createdBy: 'user-789',
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z'
          }
        ]
      }
    }
  })
  async findAll(@Param('tableId') tableId: string) {
    const fields = await this.fieldService.findAll(tableId);
    return fields;
  }

  /**
   * 创建字段
   *
   * POST /tables/:tableId/fields
   */
  @Post()
  @ApiOperation({
    summary: '创建字段',
    description: '在指定表格中创建一个新字段'
  })
  @ApiParam({
    name: 'tableId',
    description: '表格 ID',
    example: 'table-123',
    type: String
  })
  @ApiBody({
    type: CreateFieldDto,
    description: '字段信息',
    examples: {
      textField: {
        summary: '文本字段',
        description: '创建一个简单的文本字段',
        value: {
          name: '客户姓名',
          type: FieldType.TEXT,
          props: {
            maxLength: 100,
            defaultValue: ''
          },
          isRequired: true,
          isUnique: false,
          createdBy: 'user-789'
        }
      },
      currencyField: {
        summary: '货币字段',
        description: '创建一个货币字段',
        value: {
          name: '订单金额',
          type: FieldType.CURRENCY,
          props: {
            precision: 2,
            symbol: '¥',
            defaultValue: 0
          },
          isRequired: false,
          isUnique: false,
          createdBy: 'user-789'
        }
      },
      selectField: {
        summary: '选择字段',
        description: '创建一个单选字段',
        value: {
          name: '客户状态',
          type: FieldType.SELECT,
          props: {
            options: [
              { id: 'opt_1', name: '潜在客户', color: 'gray' },
              { id: 'opt_2', name: '正式客户', color: 'blue' },
              { id: 'opt_3', name: 'VIP客户', color: 'gold' }
            ],
            defaultValue: 'opt_1'
          },
          isRequired: true,
          isUnique: false,
          createdBy: 'user-789'
        }
      }
    }
  })
  @ApiResponse({
    status: 201,
    description: '成功创建字段',
    type: FieldDto
  })
  async create(@Param('tableId') tableId: string, @Body() createFieldDto: CreateFieldDto) {
    return await this.fieldService.create(tableId, createFieldDto);
  }

  /**
   * 更新字段
   *
   * PUT /tables/:tableId/fields/:id
   */
  @Put(':id')
  @ApiOperation({
    summary: '更新字段',
    description: '更新字段的配置（名称、属性、是否必填等）'
  })
  @ApiParam({
    name: 'tableId',
    description: '表格 ID',
    example: 'table-123',
    type: String
  })
  @ApiParam({
    name: 'id',
    description: '字段 ID',
    example: 'fld_123',
    type: String
  })
  @ApiBody({
    type: UpdateFieldDto,
    description: '要更新的字段信息',
    examples: {
      basic: {
        summary: '更新字段名称和配置',
        value: {
          name: '联系人姓名',
          props: {
            maxLength: 200,
            defaultValue: '未知'
          }
        }
      }
    }
  })
  @ApiResponse({
    status: 200,
    description: '成功更新字段',
    type: FieldDto
  })
  async update(
    @Param('tableId') tableId: string,
    @Param('id') id: string,
    @Body() updateFieldDto: UpdateFieldDto,
  ) {
    return await this.fieldService.update(tableId, id, updateFieldDto);
  }

  /**
   * 删除字段
   *
   * DELETE /tables/:tableId/fields/:id
   */
  @Delete(':id')
  @ApiOperation({
    summary: '删除字段',
    description: '删除字段及其在所有记录中的数据'
  })
  @ApiParam({
    name: 'tableId',
    description: '表格 ID',
    example: 'table-123',
    type: String
  })
  @ApiParam({
    name: 'id',
    description: '字段 ID',
    example: 'fld_123',
    type: String
  })
  @ApiResponse({
    status: 200,
    description: '成功删除字段',
    schema: {
      example: {
        message: '字段删除成功',
        fieldId: 'fld_123'
      }
    }
  })
  async remove(@Param('tableId') tableId: string, @Param('id') id: string) {
    return await this.fieldService.remove(tableId, id);
  }

  /**
   * 转换字段类型
   *
   * POST /tables/:tableId/fields/:id/convert
   */
  @Post(':id/convert')
  @ApiOperation({
    summary: '转换字段类型',
    description: '转换字段类型，会清空该字段的所有数据'
  })
  @ApiParam({
    name: 'tableId',
    description: '表格 ID',
    example: 'table-123',
    type: String
  })
  @ApiParam({
    name: 'id',
    description: '字段 ID',
    example: 'fld_123',
    type: String
  })
  @ApiBody({
    description: '新的字段类型和属性',
    schema: {
      example: {
        type: 'number',
        props: {
          precision: 2
        }
      }
    }
  })
  @ApiResponse({
    status: 200,
    description: '成功转换字段类型',
    type: FieldDto
  })
  async convertType(
    @Param('tableId') tableId: string,
    @Param('id') id: string,
    @Body() body: { type: string; props?: Record<string, any> },
  ) {
    return await this.fieldService.convertType(tableId, id, body.type, body.props);
  }
}
