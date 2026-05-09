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
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { RecordService } from './services/record.service';
import {
  FindRecordsDto,
  CreateRecordDto,
  UpdateRecordDto,
  DeleteRecordDto,
  ValidationErrorResponse,
} from './dto/find-records.dto';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBadRequestResponse, ApiNotFoundResponse } from '@nestjs/swagger';

/**
 * 记录控制器
 * 处理多维表格记录的 HTTP 请求
 */
@ApiTags('records')
@Controller('tables/:tableId/records')
export class RecordController {
  constructor(private readonly recordService: RecordService) {}

  /**
   * 查询记录列表（元数据驱动）
   *
   * GET /tables/:tableId/records?viewId=xxx&page=1&pageSize=20
   *
   * 核心功能：
   * 1. 根据 tableId 获取字段定义
   * 2. 如果提供 viewId，应用视图的过滤和排序
   * 3. 返回的数据中，Key 是 field_id（不是字段名）
   */
  @Get()
  @ApiOperation({ summary: '查询记录列表' })
  async findAll(
    @Param('tableId') tableId: string,
    @Query('viewId') viewId?: string,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('pageSize', new ParseIntPipe({ optional: true })) pageSize?: number,
    @Query('includeDeleted') includeDeleted?: string,
  ) {
    const dto: FindRecordsDto = {
      tableId,
      viewId,
      page: page || 1,
      pageSize: pageSize || 20,
      includeDeleted: includeDeleted === 'true',
    };

    return this.recordService.findAll(dto);
  }

  /**
   * 查询单条记录
   *
   * GET /tables/:tableId/records/:id
   */
  @Get(':id')
  @ApiOperation({ summary: '查询单条记录' })
  async findOne(@Param('tableId') tableId: string, @Param('id') id: string) {
    return this.recordService.findOne(id, tableId);
  }

  /**
   * 创建记录
   *
   * POST /tables/:tableId/records
   *
   * 请求体：
   * {
   *   "data": {
   *     "fld_123": "张三",      // ⭐ Key 必须是 field_id
   *     "fld_456": 15800.50,
   *     "fld_789": {
   *       "ids": ["contact-1"],
   *       "previews": [...]
   *     }
   *   }
   * }
   */
  @Post()
  @ApiOperation({
    summary: '创建记录',
    description: '根据字段定义进行严格的类型验证，包括字段存在性、类型检查、必填检查等'
  })
  @ApiBadRequestResponse({
    description: '数据验证失败（字段不存在、类型错误、选项无效等）',
    type: ValidationErrorResponse
  })
  @ApiNotFoundResponse({ description: '表格不存在' })
  async create(
    @Param('tableId') tableId: string,
    @Body() dto: CreateRecordDto,
  ) {
    dto.tableId = tableId;
    return this.recordService.create(dto);
  }

  /**
   * 更新记录
   *
   * PUT /tables/:tableId/records/:id
   *
   * 请求体：
   * {
   *   "data": {
   *     "fld_123": "李四"      // ⭐ Key 必须是 field_id
   *   }
   * }
   */
  @Put(':id')
  @ApiOperation({
    summary: '更新记录',
    description: '部分更新记录，只更新提供的字段。会根据字段定义进行严格的类型验证'
  })
  @ApiBadRequestResponse({
    description: '数据验证失败（字段不存在、类型错误、选项无效等）',
    type: ValidationErrorResponse
  })
  @ApiNotFoundResponse({ description: '记录不存在' })
  async update(
    @Param('tableId') tableId: string,
    @Param('id') id: string,
    @Body() dto: UpdateRecordDto,
  ) {
    return this.recordService.update(id, dto);
  }

  /**
   * 批量删除记录
   *
   * DELETE /tables/:tableId/records/batch?ids=xxx,yyy,zzz&permanent=false
   *
   * ⚠️ 注意：必须在 @Delete(':id') 之前定义，避免路由冲突
   */
  @Delete('batch')
  @ApiOperation({ summary: '批量删除记录' })
  async removeMany(
    @Param('tableId') tableId: string,
    @Query('ids') ids: string,
    @Query('permanent') permanent?: string,
  ) {
    const idArray = ids.split(',');
    return this.recordService.removeMany(tableId, idArray, permanent === 'true');
  }

  /**
   * 删除记录
   *
   * DELETE /tables/:tableId/records/:id?permanent=false
   */
  @Delete(':id')
  @ApiOperation({ summary: '删除记录' })
  async remove(
    @Param('tableId') tableId: string,
    @Param('id') id: string,
    @Query('permanent') permanent?: string,
  ) {
    return this.recordService.remove(id, permanent === 'true');
  }

  /**
   * 导出记录
   *
   * GET /tables/:tableId/records/export?viewId=xxx
   */
  @Get('export')
  @ApiOperation({ summary: '导出记录' })
  async exportRecords(
    @Param('tableId') tableId: string,
    @Query('viewId') viewId?: string,
  ) {
    return this.recordService.exportRecords(tableId, viewId);
  }
}
