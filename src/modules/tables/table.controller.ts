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
  CreateTableDto,
  UpdateTableDto,
  TableDto,
} from './dto/table.dto';

/**
 * 表格控制器
 * 处理多维表格的 HTTP 请求
 */
@ApiTags('tables')
@Controller('tables')
export class TableController {
  // 注意：这里需要注入 TableService，但由于项目中还没有实现，暂时留空
  // constructor(private readonly tableService: TableService) {}

  /**
   * 查询表格列表
   *
   * GET /tables?workspaceId=xxx&page=1&pageSize=20
   */
  @Get()
  @ApiOperation({
    summary: '查询表格列表',
    description: '获取工作空间下的所有表格，支持分页'
  })
  @ApiResponse({
    status: 200,
    description: '成功返回表格列表',
    schema: {
      example: {
        tables: [
          {
            id: 'table-123',
            name: '客户管理',
            description: '客户信息管理表',
            icon: '👥',
            isSystem: false,
            workspaceId: 'ws-456',
            createdBy: 'user-789',
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z'
          }
        ],
        total: 100,
        page: 1,
        pageSize: 20,
        totalPages: 5
      }
    }
  })
  async findAll(
    @Query('workspaceId') workspaceId?: string,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('pageSize', new ParseIntPipe({ optional: true })) pageSize?: number,
  ) {
    // TODO: 实现查询逻辑
    return {
      tables: [],
      total: 0,
      page: page || 1,
      pageSize: pageSize || 20,
      totalPages: 0,
    };
  }

  /**
   * 查询单个表格
   *
   * GET /tables/:id
   */
  @Get(':id')
  @ApiOperation({
    summary: '查询单个表格',
    description: '根据表格 ID 获取表格详细信息'
  })
  @ApiParam({
    name: 'id',
    description: '表格 ID',
    example: 'table-123',
    type: String
  })
  @ApiResponse({
    status: 200,
    description: '成功返回表格详细信息',
    type: TableDto
  })
  async findOne(@Param('id') id: string) {
    // TODO: 实现查询逻辑
    return {
      id,
      name: '示例表格',
      description: '这是一个示例表格',
      icon: '📊',
      isSystem: false,
      workspaceId: 'ws-456',
      createdBy: 'user-789',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * 创建表格
   *
   * POST /tables
   */
  @Post()
  @ApiOperation({
    summary: '创建表格',
    description: '创建一个新的多维表格'
  })
  @ApiBody({
    type: CreateTableDto,
    description: '表格信息',
    examples: {
      basic: {
        summary: '基础示例',
        description: '创建一个简单的客户管理表格',
        value: {
          name: '客户管理',
          description: '客户信息管理表',
          icon: '👥',
          isSystem: false,
          workspaceId: 'ws-456',
          createdBy: 'user-789'
        }
      },
      minimal: {
        summary: '最小示例',
        description: '只提供必填字段',
        value: {
          name: '简单表格',
          workspaceId: 'ws-456'
        }
      }
    }
  })
  @ApiResponse({
    status: 201,
    description: '成功创建表格',
    type: TableDto
  })
  async create(@Body() createTableDto: CreateTableDto) {
    // TODO: 实现创建逻辑
    return {
      id: 'table-new-' + Date.now(),
      ...createTableDto,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * 更新表格
   *
   * PUT /tables/:id
   */
  @Put(':id')
  @ApiOperation({
    summary: '更新表格',
    description: '更新表格的基本信息（名称、描述、图标等）'
  })
  @ApiParam({
    name: 'id',
    description: '表格 ID',
    example: 'table-123',
    type: String
  })
  @ApiBody({
    type: UpdateTableDto,
    description: '要更新的表格信息',
    examples: {
      basic: {
        summary: '更新名称和描述',
        value: {
          name: '客户管理（已更新）',
          description: '更新后的描述',
          icon: '🏢'
        }
      }
    }
  })
  @ApiResponse({
    status: 200,
    description: '成功更新表格',
    type: TableDto
  })
  async update(@Param('id') id: string, @Body() updateTableDto: UpdateTableDto) {
    // TODO: 实现更新逻辑
    return {
      id,
      ...updateTableDto,
      updatedAt: new Date(),
    };
  }

  /**
   * 删除表格
   *
   * DELETE /tables/:id
   */
  @Delete(':id')
  @ApiOperation({
    summary: '删除表格',
    description: '删除表格及其所有相关数据（字段、记录、视图等）'
  })
  @ApiParam({
    name: 'id',
    description: '表格 ID',
    example: 'table-123',
    type: String
  })
  @ApiResponse({
    status: 200,
    description: '成功删除表格',
    schema: {
      example: {
        message: '表格删除成功',
        tableId: 'table-123'
      }
    }
  })
  async remove(@Param('id') id: string) {
    // TODO: 实现删除逻辑
    return {
      message: '表格删除成功',
      tableId: id,
    };
  }
}
