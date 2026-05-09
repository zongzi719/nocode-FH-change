import { Test, TestingModule } from '@nestjs/testing';
import { RecordService } from '../src/modules/records/services/record.service';
import { FieldValidatorService } from '../src/modules/records/services/field-validator.service';
import { QueryBuilderService } from '../src/modules/records/services/query-builder.service';
import { PrismaService } from '../src/modules/prisma/prisma.service';
import { FieldType, FilterOperator } from '../src/modules/records/types/field.types';

/**
 * RecordService 单元测试
 *
 * 测试重点：
 * 1. 元数据驱动的查询逻辑
 * 2. Filter 和 Sort 的转换
 * 3. 数据验证
 * 4. Field ID 绑定（返回的 JSON 中 Key 必须是 field_id）
 */
describe('RecordService', () => {
  let service: RecordService;
  let prisma: PrismaService;
  let fieldValidator: FieldValidatorService;
  let queryBuilder: QueryBuilderService;

  // Mock 数据
  const mockTableId = 'table-123';
  const mockViewId = 'view-456';
  const mockRecordId = 'record-789';

  const mockFields = [
    {
      id: 'fld_name',
      tableId: mockTableId,
      name: '客户姓名',
      type: FieldType.TEXT,
      props: {},
      isRequired: true,
      isUnique: false,
      isSystem: false,
    },
    {
      id: 'fld_amount',
      tableId: mockTableId,
      name: '订单金额',
      type: FieldType.CURRENCY,
      props: { precision: 2, symbol: '¥' },
      isRequired: false,
      isUnique: false,
      isSystem: false,
    },
    {
      id: 'fld_status',
      tableId: mockTableId,
      name: '客户状态',
      type: FieldType.SELECT,
      props: {
        options: [
          { id: 'opt_1', name: '潜在客户', color: 'blue' },
          { id: 'opt_2', name: '正式客户', color: 'green' },
        ],
      },
      isRequired: false,
      isUnique: false,
      isSystem: false,
    },
  ];

  const mockRecords = [
    {
      id: mockRecordId,
      table_id: mockTableId,
      data: {
        fld_name: '张三',
        fld_amount: 15800.50,
        fld_status: 'opt_2',
      },
      created_by: 'user-1',
      created_at: new Date(),
      updated_by: null,
      updated_at: new Date(),
      is_deleted: false,
      deleted_at: null,
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RecordService,
        FieldValidatorService,
        QueryBuilderService,
        {
          provide: PrismaService,
          useValue: {
            field: {
              findMany: jest.fn().mockResolvedValue(mockFields),
            },
            view: {
              findFirst: jest.fn(),
            },
            record: {
              findUnique: jest.fn(),
              findMany: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
              updateMany: jest.fn(),
              deleteMany: jest.fn(),
              count: jest.fn(),
            },
            $queryRawUnsafe: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<RecordService>(RecordService);
    prisma = module.get<PrismaService>(PrismaService);
    fieldValidator = module.get<FieldValidatorService>(FieldValidatorService);
    queryBuilder = module.get<QueryBuilderService>(QueryBuilderService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  /**
   * 测试 1：查询记录列表（无视图过滤）
   */
  describe('findAll', () => {
    it('should return records with field_id as key', async () => {
      // Arrange
      (prisma.$queryRawUnsafe as jest.Mock).mockResolvedValue(mockRecords);
      (prisma.record.count as jest.Mock).mockResolvedValue(1);

      // Act
      const result = await service.findAll({
        tableId: mockTableId,
        page: 1,
        pageSize: 20,
      });

      // Assert
      expect(result.records).toHaveLength(1);
      expect(result.records[0].data).toEqual({
        fld_name: '张三', // ⭐ Key 是 field_id
        fld_amount: 15800.50,
        fld_status: 'opt_2',
      });
      expect(result.records[0]._fields).toBeDefined(); // ⭐ 包含字段元数据
      expect(result.total).toBe(1);
    });

    it('should apply view filter and sort', async () => {
      // Arrange
      const mockView = {
        id: mockViewId,
        tableId: mockTableId,
        props: {
          filter: {
            conjunction: 'and',
            conditions: [
              {
                fieldId: 'fld_name',
                operator: FilterOperator.CONTAINS,
                value: '张',
              },
            ],
          },
          sort: [{ fieldId: 'fld_amount', desc: true }],
        },
      };

      (prisma.view.findFirst as jest.Mock).mockResolvedValue(mockView);
      (prisma.$queryRawUnsafe as jest.Mock).mockResolvedValue(mockRecords);
      (prisma.record.count as jest.Mock).mockResolvedValue(1);

      // Act
      const result = await service.findAll({
        tableId: mockTableId,
        viewId: mockViewId,
        page: 1,
        pageSize: 20,
      });

      // Assert
      expect(prisma.$queryRawUnsafe).toHaveBeenCalled();
      expect(result.records).toHaveLength(1);
    });
  });

  /**
   * 测试 2：创建记录（数据验证）
   */
  describe('create', () => {
    it('should validate data and create record', async () => {
      // Arrange
      const createDto = {
        tableId: mockTableId,
        data: {
          fld_name: '李四',
          fld_amount: 20000.00,
          fld_status: 'opt_1',
        },
        createdBy: 'user-1',
      };

      (prisma.record.create as jest.Mock).mockResolvedValue({
        ...mockRecords[0],
        id: 'record-new',
        data: createDto.data,
      });

      // Act
      const result = await service.create(createDto);

      // Assert
      expect(prisma.record.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          tableId: mockTableId,
          data: createDto.data,
          createdBy: 'user-1',
        }),
      });
      expect(result.data.fld_name).toBe('李四'); // ⭐ Key 是 field_id
    });

    it('should throw error if field does not exist', async () => {
      // Arrange
      const createDto = {
        tableId: mockTableId,
        data: {
          fld_nonexistent: 'value', // ⚠️ 不存在的字段
        },
        createdBy: 'user-1',
      };

      // Act & Assert
      await expect(service.create(createDto)).rejects.toThrow(
        'Field not found: fld_nonexistent',
      );
    });

    it('should throw error if field type is invalid', async () => {
      // Arrange
      const createDto = {
        tableId: mockTableId,
        data: {
          fld_name: '张三',
          fld_amount: 'not a number', // ⚠️ 类型错误
        },
        createdBy: 'user-1',
      };

      // Act & Assert
      await expect(service.create(createDto)).rejects.toThrow();
    });

    it('should throw error if required field is missing', async () => {
      // Arrange
      const createDto = {
        tableId: mockTableId,
        data: {
          fld_amount: 15800.50, // ⚠️ 缺少必填字段 fld_name
        },
        createdBy: 'user-1',
      };

      // Act & Assert
      await expect(service.create(createDto)).rejects.toThrow();
    });

    it('should throw error if system field is written', async () => {
      // Arrange
      const createDto = {
        tableId: mockTableId,
        data: {
          fld_name: '张三',
          fld_created_time: new Date(), // ⚠️ 系统字段
        },
        createdBy: 'user-1',
      };

      // Act & Assert
      await expect(service.create(createDto)).rejects.toThrow('read-only');
    });
  });

  /**
   * 测试 3：更新记录
   */
  describe('update', () => {
    it('should update record partially', async () => {
      // Arrange
      (prisma.record.findUnique as jest.Mock).mockResolvedValue(mockRecords[0]);
      (prisma.record.update as jest.Mock).mockResolvedValue({
        ...mockRecords[0],
        data: {
          ...mockRecords[0].data,
          fld_amount: 30000.00,
        },
      });

      const updateDto = {
        data: {
          fld_amount: 30000.00, // 只更新金额
        },
        updatedBy: 'user-1',
      };

      // Act
      const result = await service.update(mockRecordId, updateDto);

      // Assert
      expect(result.data.fld_amount).toBe(30000.00);
      expect(result.data.fld_name).toBe('张三'); // 其他字段保持不变
    });
  });

  /**
   * 测试 4：删除记录
   */
  describe('remove', () => {
    it('should soft delete record by default', async () => {
      // Arrange
      (prisma.record.findUnique as jest.Mock).mockResolvedValue(mockRecords[0]);
      (prisma.record.update as jest.Mock).mockResolvedValue({});

      // Act
      const result = await service.remove(mockRecordId, false);

      // Assert
      expect(prisma.record.update).toHaveBeenCalledWith({
        where: { id: mockRecordId },
        data: expect.objectContaining({
          isDeleted: true,
          deletedAt: expect.any(Date),
        }),
      });
      expect(result.message).toContain('deleted');
    });

    it('should permanently delete if permanent=true', async () => {
      // Arrange
      (prisma.record.findUnique as jest.Mock).mockResolvedValue(mockRecords[0]);
      (prisma.record.delete as jest.Mock).mockResolvedValue({});

      // Act
      const result = await service.remove(mockRecordId, true);

      // Assert
      expect(prisma.record.delete).toHaveBeenCalledWith({
        where: { id: mockRecordId },
      });
      expect(result.message).toContain('permanently');
    });
  });
});

/**
 * FieldValidatorService 单元测试
 */
describe('FieldValidatorService', () => {
  let service: FieldValidatorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FieldValidatorService],
    }).compile();

    service = module.get<FieldValidatorService>(FieldValidatorService);
  });

  it('should validate text field', () => {
    const field = {
      id: 'fld_text',
      tableId: 'table-1',
      name: '文本字段',
      type: FieldType.TEXT,
      props: {},
      isRequired: false,
      isUnique: false,
      isSystem: false,
    };

    // ✅ 有效值
    expect(() => service.validateFieldValue('fld_text', 'hello', field)).not.toThrow();

    // ❌ 无效值
    expect(() => service.validateFieldValue('fld_text', 123, field)).toThrow();
  });

  it('should validate number field', () => {
    const field = {
      id: 'fld_number',
      tableId: 'table-1',
      name: '数字字段',
      type: FieldType.NUMBER,
      props: {},
      isRequired: false,
      isUnique: false,
      isSystem: false,
    };

    // ✅ 有效值
    expect(() => service.validateFieldValue('fld_number', 123, field)).not.toThrow();

    // ❌ 无效值
    expect(() => service.validateFieldValue('fld_number', '123', field)).toThrow();
  });

  it('should validate select field', () => {
    const field = {
      id: 'fld_select',
      tableId: 'table-1',
      name: '单选字段',
      type: FieldType.SELECT,
      props: {
        options: [
          { id: 'opt_1', name: '选项1' },
          { id: 'opt_2', name: '选项2' },
        ],
      },
      isRequired: false,
      isUnique: false,
      isSystem: false,
    };

    // ✅ 有效值
    expect(() => service.validateFieldValue('fld_select', 'opt_1', field)).not.toThrow();

    // ❌ 无效值
    expect(() => service.validateFieldValue('fld_select', 'opt_3', field)).toThrow();
  });
});

/**
 * QueryBuilderService 单元测试
 */
describe('QueryBuilderService', () => {
  let service: QueryBuilderService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [QueryBuilderService],
    }).compile();

    service = module.get<QueryBuilderService>(QueryBuilderService);
  });

  it('should build equals condition', () => {
    const filterConfig = {
      conjunction: 'and' as const,
      conditions: [
        {
          fieldId: 'fld_name',
          operator: FilterOperator.EQUALS,
          value: '张三',
        },
      ],
    };

    const result = service.buildWhereClause(filterConfig);
    expect(result).toHaveProperty('AND');
  });

  it('should build contains condition', () => {
    const filterConfig = {
      conjunction: 'and' as const,
      conditions: [
        {
          fieldId: 'fld_name',
          operator: FilterOperator.CONTAINS,
          value: '张',
        },
      ],
    };

    const result = service.buildWhereClause(filterConfig);
    expect(result).toHaveProperty('AND');
  });

  it('should build greater than condition', () => {
    const filterConfig = {
      conjunction: 'and' as const,
      conditions: [
        {
          fieldId: 'fld_amount',
          operator: FilterOperator.GREATER_THAN,
          value: 1000,
        },
      ],
    };

    const result = service.buildWhereClause(filterConfig);
    expect(result).toHaveProperty('AND');
  });

  it('should build raw query', () => {
    const filterConfig = {
      conjunction: 'and' as const,
      conditions: [
        {
          fieldId: 'fld_name',
          operator: FilterOperator.CONTAINS,
          value: '张',
        },
      ],
    };

    const { query, params } = service.buildRawQuery('table-123', filterConfig, [], 1, 20);

    expect(query).toContain('SELECT * FROM records');
    expect(query).toContain('WHERE table_id = $1');
    expect(query).toContain('data->>');
    expect(query).toContain('ILIKE');
    expect(params).toContain('table-123');
    expect(params).toContain('%张%');
  });
});

/**
 * 集成测试思路
 *
 * 1. 测试完整的数据流：创建记录 → 应用视图过滤 → 查询记录 → 更新记录 → 删除记录
 * 2. 测试复杂的 Filter 配置（嵌套条件组）
 * 3. 测试 link_to_record 字段的创建和查询
 * 4. 测试性能（大量数据查询）
 *
 * 示例：
 */
describe('Integration Tests', () => {
  it('should handle complete workflow', async () => {
    // 1. 创建记录
    // 2. 应用视图过滤查询
    // 3. 更新记录
    // 4. 删除记录
    // 5. 验证数据一致性
  });

  it('should handle complex filter with nested groups', async () => {
    const filterConfig = {
      conjunction: 'and' as const,
      conditions: [
        {
          fieldId: 'fld_status',
          operator: FilterOperator.EQUALS,
          value: '正式客户',
        },
      ],
      groups: [
        {
          conjunction: 'or' as const,
          conditions: [
            {
              fieldId: 'fld_amount',
              operator: FilterOperator.GREATER_THAN,
              value: 10000,
            },
            {
              fieldId: 'fld_name',
              operator: FilterOperator.CONTAINS,
              value: 'VIP',
            },
          ],
        },
      ],
    };

    // 测试嵌套条件组的查询
  });
});
