import { FieldType, type FieldConfig } from '@/types/field.types';

/**
 * Mock 字段元数据配置
 */
export const mockMeta: FieldConfig[] = [
  {
    id: 'fld_1',
    name: '客户名称',
    type: FieldType.text,
    required: true,
  },
  {
    id: 'fld_2',
    name: '订单金额',
    type: FieldType.currency,
    props: {
      precision: 2,
      symbol: '¥',
    },
  },
  {
    id: 'fld_3',
    name: '优先级',
    type: FieldType.select,
    props: {
      options: [
        {
          id: 'opt_high',
          name: '高',
          color: 'red', // 红色背景、深红色文字
        },
        {
          id: 'opt_medium',
          name: '中',
          color: 'yellow', // 黄色背景、深黄色文字
        },
        {
          id: 'opt_low',
          name: '低',
          color: 'blue', // 蓝色背景、深蓝色文字
        },
      ],
    },
  },
  {
    id: 'fld_4',
    name: '交付日期',
    type: FieldType.date,
    props: {
      dateFormat: 'yyyy-MM-dd',
      includeTime: false,
    },
  },
];

/**
 * Mock 记录数据
 */
export const mockRecords: Record<string, any>[] = [
  {
    fld_1: '华为技术有限公司',
    fld_2: 1234567.89,
    fld_3: 'opt_high',
    fld_4: '2024-03-15',
  },
  {
    fld_1: '腾讯科技有限公司',
    fld_2: 2345678.5,
    fld_3: 'opt_medium',
    fld_4: '2024-04-20',
  },
  {
    fld_1: '阿里巴巴集团',
    fld_2: 3456789.0,
    fld_3: 'opt_low',
    fld_4: '2024-05-10',
  },
  {
    fld_1: '字节跳动',
    fld_2: 4567890.25,
    fld_3: 'opt_high',
    fld_4: '2024-06-01',
  },
  {
    fld_1: '百度在线网络技术公司',
    fld_2: 5678901.75,
    fld_3: 'opt_medium',
    fld_4: '2024-07-15',
  },
  {
    // 空值测试
    fld_1: '',
    fld_2: null,
    fld_3: null,
    fld_4: null,
  },
  {
    // 边界值测试
    fld_1: '小米科技',
    fld_2: 999999999.99,
    fld_3: 'opt_low',
    fld_4: '2024-12-31',
  },
];
