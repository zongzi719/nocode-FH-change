import { Injectable } from '@nestjs/common';
import { FilterConfig, FilterOperator, SortConfig, FieldType } from '../types/field.types';

/**
 * 查询构建器服务
 * 负责将 JSONB 配置转换为 Prisma/PostgreSQL 查询条件
 */
@Injectable()
export class QueryBuilderService {
  /**
   * 构建 Prisma where 条件（基于 FilterConfig）
   */
  buildWhereClause(filterConfig: FilterConfig): any {
    if (!filterConfig || !filterConfig.conditions || filterConfig.conditions.length === 0) {
      return {};
    }

    const conditions = filterConfig.conditions.map(condition => this.buildCondition(condition));

    if (filterConfig.groups && filterConfig.groups.length > 0) {
      const groupConditions = filterConfig.groups.map(group => this.buildWhereClause(group));
      conditions.push(...groupConditions);
    }

    // 根据 conjunction 组合条件
    const conjunction = filterConfig.conjunction || 'and';

    if (conjunction === 'and') {
      return { AND: conditions };
    } else {
      return { OR: conditions };
    }
  }

  /**
   * 构建单个过滤条件
   */
  private buildCondition(condition: any): any {
    const { fieldId, operator, value } = condition;

    // JSONB 路径查询语法：data->>'field_id'
    const dataPath = `data->>'${fieldId}'`;

    switch (operator) {
      case FilterOperator.EQUALS:
        return {
          raw: `${dataPath} = ${this.escapeValue(value)}`
        };

      case FilterOperator.NOT_EQUALS:
        return {
          raw: `${dataPath} != ${this.escapeValue(value)}`
        };

      case FilterOperator.CONTAINS:
        return {
          raw: `${dataPath} ILIKE ${this.escapeValue(`%${value}%`)}`
        };

      case FilterOperator.NOT_CONTAINS:
        return {
          raw: `${dataPath} NOT ILIKE ${this.escapeValue(`%${value}%`)}`
        };

      case FilterOperator.STARTS_WITH:
        return {
          raw: `${dataPath} ILIKE ${this.escapeValue(`${value}%`)}`
        };

      case FilterOperator.ENDS_WITH:
        return {
          raw: `${dataPath} ILIKE ${this.escapeValue(`%${value}`)}`
        };

      case FilterOperator.GREATER_THAN:
        return {
          raw: `CAST(${dataPath} AS NUMERIC) > ${this.escapeNumericValue(value)}`
        };

      case FilterOperator.GREATER_THAN_OR_EQUAL:
        return {
          raw: `CAST(${dataPath} AS NUMERIC) >= ${this.escapeNumericValue(value)}`
        };

      case FilterOperator.LESS_THAN:
        return {
          raw: `CAST(${dataPath} AS NUMERIC) < ${this.escapeNumericValue(value)}`
        };

      case FilterOperator.LESS_THAN_OR_EQUAL:
        return {
          raw: `CAST(${dataPath} AS NUMERIC) <= ${this.escapeNumericValue(value)}`
        };

      case FilterOperator.IS_EMPTY:
        return {
          raw: `(${dataPath} IS NULL OR ${dataPath} = '')`
        };

      case FilterOperator.IS_NOT_EMPTY:
        return {
          raw: `(${dataPath} IS NOT NULL AND ${dataPath} != '')`
        };

      case FilterOperator.IN:
        if (!Array.isArray(value) || value.length === 0) {
          return { raw: '1 = 0' }; // 无效条件，不返回任何结果
        }
        const inValues = value.map((v: any) => this.escapeValue(v)).join(', ');
        return {
          raw: `${dataPath} IN (${inValues})`
        };

      case FilterOperator.NOT_IN:
        if (!Array.isArray(value) || value.length === 0) {
          return { raw: '1 = 1' }; // 有效条件，返回所有结果
        }
        const notInValues = value.map((v: any) => this.escapeValue(v)).join(', ');
        return {
          raw: `${dataPath} NOT IN (${notInValues})`
        };

      default:
        console.warn(`Unknown operator: ${operator}`);
        return {};
    }
  }

  /**
   * 构建排序条件（基于 SortConfig）
   */
  buildOrderByClause(sortConfigs: SortConfig[]): any {
    if (!sortConfigs || sortConfigs.length === 0) {
      return { createdAt: 'desc' }; // 默认按创建时间倒序
    }

    // 注意：JSONB 字段的排序需要使用 raw query
    const orderBy: any = {};

    for (const sortConfig of sortConfigs) {
      const { fieldId, desc } = sortConfig;
      const order = desc ? 'DESC' : 'ASC';
      orderBy[`data->>'${fieldId}'`] = order;
    }

    return orderBy;
  }

  /**
   * 转义字符串值（用于 SQL 查询）
   */
  private escapeValue(value: any): string {
    if (value === null || value === undefined) {
      return 'NULL';
    }

    if (typeof value === 'string') {
      // 转义单引号
      const escaped = value.replace(/'/g, "''");
      return `'${escaped}'`;
    }

    if (typeof value === 'boolean') {
      return value ? 'TRUE' : 'FALSE';
    }

    return String(value);
  }

  /**
   * 转义数字值
   */
  private escapeNumericValue(value: any): string {
    if (typeof value === 'number') {
      return String(value);
    }

    const num = parseFloat(value);
    if (isNaN(num)) {
      return '0';
    }

    return String(num);
  }

  /**
   * 构建完整的 Prisma 查询参数
   */
  buildQueryParams(filterConfig?: FilterConfig, sortConfigs?: SortConfig[], page = 1, pageSize = 20) {
    const params: any = {
      skip: (page - 1) * pageSize,
      take: pageSize,
    };

    if (filterConfig) {
      const whereClause = this.buildWhereClause(filterConfig);
      if (Object.keys(whereClause).length > 0) {
        params.where = whereClause;
      }
    }

    if (sortConfigs && sortConfigs.length > 0) {
      params.orderBy = this.buildOrderByClause(sortConfigs);
    } else {
      params.orderBy = { createdAt: 'desc' };
    }

    return params;
  }

  /**
   * 构建原始 SQL 查询（用于复杂的 JSONB 过滤）
   *
   * 示例：
   * queryBuilder.buildRawQuery('table-123', filterConfig, sortConfigs, 1, 20)
   */
  buildRawQuery(
    tableId: string,
    filterConfig?: FilterConfig,
    sortConfigs?: SortConfig[],
    page = 1,
    pageSize = 20
  ): { query: string; params: any[] } {
    let query = `SELECT * FROM records WHERE table_id = $1`;
    const params: any[] = [tableId];
    let paramIndex = 2;

    // 添加过滤条件
    if (filterConfig && filterConfig.conditions && filterConfig.conditions.length > 0) {
      const whereClause = this.buildRawWhereClause(filterConfig, paramIndex);
      query += ` AND ${whereClause.sql}`;
      params.push(...whereClause.params);
      paramIndex += whereClause.params.length;
    }

    // 添加排序
    if (sortConfigs && sortConfigs.length > 0) {
      const orderClauses = sortConfigs.map(sort => {
        const { fieldId, desc } = sort;
        const order = desc ? 'DESC' : 'ASC';
        return `data->>'${fieldId}' ${order}`;
      });
      query += ` ORDER BY ${orderClauses.join(', ')}`;
    } else {
      query += ` ORDER BY created_at DESC`;
    }

    // 添加分页
    const offset = (page - 1) * pageSize;
    query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(pageSize, offset);

    return { query, params };
  }

  /**
   * 构建原始 WHERE 子句
   */
  private buildRawWhereClause(filterConfig: FilterConfig, startParamIndex: number): {
    sql: string;
    params: any[];
  } {
    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = startParamIndex;

    for (const condition of filterConfig.conditions) {
      const { sql, params: conditionParams } = this.buildRawCondition(condition, paramIndex);
      conditions.push(sql);
      params.push(...conditionParams);
      paramIndex += conditionParams.length;
    }

    // 处理嵌套条件组
    if (filterConfig.groups && filterConfig.groups.length > 0) {
      for (const group of filterConfig.groups) {
        const { sql, params: groupParams } = this.buildRawWhereClause(group, paramIndex);
        conditions.push(`(${sql})`);
        params.push(...groupParams);
        paramIndex += groupParams.length;
      }
    }

    const conjunction = filterConfig.conjunction || 'and';
    const sql = conditions.join(` ${conjunction.toUpperCase()} `);

    return { sql, params };
  }

  /**
   * 构建原始过滤条件
   */
  private buildRawCondition(condition: any, startParamIndex: number): {
    sql: string;
    params: any[];
  } {
    const { fieldId, operator, value } = condition;
    const dataPath = `data->>'${fieldId}'`;
    const params: any[] = [];
    let sql = '';
    let paramIndex = startParamIndex;

    switch (operator) {
      case FilterOperator.EQUALS:
        sql = `${dataPath} = $${paramIndex}`;
        params.push(value);
        break;

      case FilterOperator.NOT_EQUALS:
        sql = `${dataPath} != $${paramIndex}`;
        params.push(value);
        break;

      case FilterOperator.CONTAINS:
        sql = `${dataPath} ILIKE $${paramIndex}`;
        params.push(`%${value}%`);
        break;

      case FilterOperator.NOT_CONTAINS:
        sql = `${dataPath} NOT ILIKE $${paramIndex}`;
        params.push(`%${value}%`);
        break;

      case FilterOperator.STARTS_WITH:
        sql = `${dataPath} ILIKE $${paramIndex}`;
        params.push(`${value}%`);
        break;

      case FilterOperator.ENDS_WITH:
        sql = `${dataPath} ILIKE $${paramIndex}`;
        params.push(`%${value}`);
        break;

      case FilterOperator.GREATER_THAN:
        sql = `CAST(${dataPath} AS NUMERIC) > $${paramIndex}`;
        params.push(parseFloat(value) || 0);
        break;

      case FilterOperator.GREATER_THAN_OR_EQUAL:
        sql = `CAST(${dataPath} AS NUMERIC) >= $${paramIndex}`;
        params.push(parseFloat(value) || 0);
        break;

      case FilterOperator.LESS_THAN:
        sql = `CAST(${dataPath} AS NUMERIC) < $${paramIndex}`;
        params.push(parseFloat(value) || 0);
        break;

      case FilterOperator.LESS_THAN_OR_EQUAL:
        sql = `CAST(${dataPath} AS NUMERIC) <= $${paramIndex}`;
        params.push(parseFloat(value) || 0);
        break;

      case FilterOperator.IS_EMPTY:
        sql = `(${dataPath} IS NULL OR ${dataPath} = '')`;
        break;

      case FilterOperator.IS_NOT_EMPTY:
        sql = `(${dataPath} IS NOT NULL AND ${dataPath} != '')`;
        break;

      case FilterOperator.IN:
        if (Array.isArray(value) && value.length > 0) {
          const placeholders = value.map((_, i) => `$${paramIndex + i}`).join(', ');
          sql = `${dataPath} IN (${placeholders})`;
          params.push(...value);
        } else {
          sql = '1 = 0'; // 无效条件
        }
        break;

      case FilterOperator.NOT_IN:
        if (Array.isArray(value) && value.length > 0) {
          const placeholders = value.map((_, i) => `$${paramIndex + i}`).join(', ');
          sql = `${dataPath} NOT IN (${placeholders})`;
          params.push(...value);
        } else {
          sql = '1 = 1'; // 有效条件
        }
        break;

      default:
        console.warn(`Unknown operator: ${operator}`);
        sql = '1 = 1';
        break;
    }

    return { sql, params };
  }
}
