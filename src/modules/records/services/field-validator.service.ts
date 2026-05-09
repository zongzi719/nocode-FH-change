import { Injectable } from '@nestjs/common';
import { FieldType, FieldDefinition, ValidationError, FieldNotFoundError } from '../types/field.types';

/**
 * 字段数据验证服务
 * 负责根据字段类型验证数据的有效性
 */
@Injectable()
export class FieldValidatorService {
  /**
   * 验证记录数据
   * @param data 记录数据（Key 为 field_id）
   * @param fields 字段定义列表
   * @throws ValidationError 验证失败时抛出
   * @throws FieldNotFoundError 字段不存在时抛出
   */
  validateRecordData(data: Record<string, any>, fields: FieldDefinition[]): void {
    const fieldMap = new Map(fields.map(f => [f.id, f]));

    for (const [fieldId, value] of Object.entries(data)) {
      const field = fieldMap.get(fieldId);

      if (!field) {
        throw new FieldNotFoundError(fieldId);
      }

      this.validateFieldValue(fieldId, value, field);
    }

    // 检查必填字段
    for (const field of fields) {
      if (field.isRequired && !data[field.id]) {
        throw new ValidationError(
          field.id,
          field.type,
          undefined,
          `Field "${field.name}" is required`
        );
      }
    }
  }

  /**
   * 验证单个字段的值
   * Public 方法，便于测试
   */
  validateFieldValue(fieldId: string, value: any, field: FieldDefinition): void {
    // 系统字段和只读字段不允许写入
    if (field.isSystem) {
      throw new ValidationError(
        field.id,
        field.type,
        value,
        `System field "${field.name}" is read-only`
      );
    }

    // Formula 和 Lookup 字段不允许写入
    if (field.type === FieldType.FORMULA || field.type === FieldType.LOOKUP) {
      throw new ValidationError(
        field.id,
        field.type,
        value,
        `Field "${field.name}" is read-only (calculated field)`
      );
    }

    // 空值检查（如果是 null 或 undefined，跳过类型检查）
    if (value === null || value === undefined || value === '') {
      return;
    }

    // 根据字段类型进行验证
    switch (field.type) {
      case FieldType.NUMBER:
      case FieldType.CURRENCY:
      case FieldType.PERCENT:
      case FieldType.RATING:
        this.validateNumber(field, value);
        break;

      case FieldType.TEXT:
      case FieldType.EMAIL:
      case FieldType.PHONE:
      case FieldType.URL:
        this.validateText(field, value);
        break;

      case FieldType.LONG_TEXT:
        this.validateLongText(field, value);
        break;

      case FieldType.CHECKBOX:
        this.validateCheckbox(value);
        break;

      case FieldType.SELECT:
        this.validateSelect(field, value);
        break;

      case FieldType.MULTI_SELECT:
        this.validateMultiSelect(field, value);
        break;

      case FieldType.DATE:
        this.validateDate(value);
        break;

      case FieldType.MEMBER:
        this.validateMember(value);
        break;

      case FieldType.ATTACHMENT:
        this.validateAttachment(value);
        break;

      case FieldType.LINK_TO_RECORD:
        this.validateLinkToRecord(value);
        break;

      case FieldType.AUTO_NUMBER:
        throw new ValidationError(
          field.id,
          field.type,
          value,
          `Field "${field.name}" is auto-generated`
        );

      default:
        // 其他类型暂不验证
        break;
    }
  }

  /**
   * 验证数字类型
   */
  private validateNumber(field: FieldDefinition, value: any): void {
    if (typeof value !== 'number' || isNaN(value)) {
      throw new ValidationError(
        field.id,
        field.type,
        value,
        `Field "${field.name}" must be a number`
      );
    }

    // 检查精度配置
    const precision = field.props.precision ?? 2;
    const multiplier = Math.pow(10, precision);
    if (!Number.isFinite(value * multiplier)) {
      throw new ValidationError(
        field.id,
        field.type,
        value,
        `Field "${field.name}" exceeds maximum precision of ${precision} decimal places`
      );
    }
  }

  /**
   * 验证文本类型
   */
  private validateText(field: FieldDefinition, value: any): void {
    if (typeof value !== 'string') {
      throw new ValidationError(
        field.id,
        field.type,
        value,
        `Field "${field.name}" must be a string`
      );
    }

    const maxLength = field.props.maxLength ?? 255;
    if (value.length > maxLength) {
      throw new ValidationError(
        field.id,
        field.type,
        value,
        `Field "${field.name}" exceeds maximum length of ${maxLength}`
      );
    }

    // 邮箱验证
    if (field.type === FieldType.EMAIL) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        throw new ValidationError(
          field.id,
          field.type,
          value,
          `Field "${field.name}" must be a valid email address`
        );
      }
    }

    // URL 验证
    if (field.type === FieldType.URL) {
      try {
        new URL(value);
      } catch {
        throw new ValidationError(
          field.id,
          field.type,
          value,
          `Field "${field.name}" must be a valid URL`
        );
      }
    }
  }

  /**
   * 验证长文本类型
   */
  private validateLongText(field: FieldDefinition, value: any): void {
    if (typeof value !== 'string') {
      throw new ValidationError(
        field.id,
        field.type,
        value,
        `Field "${field.name}" must be a string`
      );
    }

    const maxLength = field.props.maxLength ?? 5000;
    if (value.length > maxLength) {
      throw new ValidationError(
        field.id,
        field.type,
        value,
        `Field "${field.name}" exceeds maximum length of ${maxLength}`
      );
    }
  }

  /**
   * 验证复选框类型
   */
  private validateCheckbox(value: any): void {
    if (typeof value !== 'boolean') {
      throw new ValidationError(
        '',
        FieldType.CHECKBOX,
        value,
        `Checkbox field must be a boolean`
      );
    }
  }

  /**
   * 验证单选类型
   */
  private validateSelect(field: FieldDefinition, value: any): void {
    if (typeof value !== 'string') {
      throw new ValidationError(
        field.id,
        field.type,
        value,
        `Field "${field.name}" must be a string`
      );
    }

    const options = field.props.options ?? [];
    const optionIds = options.map((opt: any) => opt.id);

    if (!optionIds.includes(value)) {
      throw new ValidationError(
        field.id,
        field.type,
        value,
        `Field "${field.name}" has invalid option value`
      );
    }
  }

  /**
   * 验证多选类型
   */
  private validateMultiSelect(field: FieldDefinition, value: any): void {
    if (!Array.isArray(value)) {
      throw new ValidationError(
        field.id,
        field.type,
        value,
        `Field "${field.name}" must be an array`
      );
    }

    const options = field.props.options ?? [];
    const optionIds = new Set(options.map((opt: any) => opt.id));

    for (const item of value) {
      if (typeof item !== 'string' || !optionIds.has(item)) {
        throw new ValidationError(
          field.id,
          field.type,
          value,
          `Field "${field.name}" has invalid option values`
        );
      }
    }
  }

  /**
   * 验证日期类型
   * 强制要求 ISO 8601 格式（如：2024-01-15T10:30:00.000Z 或 2024-01-15）
   */
  private validateDate(value: any): void {
    // 检查是否为字符串
    if (typeof value !== 'string') {
      throw new ValidationError(
        '',
        FieldType.DATE,
        value,
        `Date field must be a string in ISO 8601 format (e.g., 2024-01-15T10:30:00.000Z or 2024-01-15)`
      );
    }

    // 验证 ISO 8601 格式
    // 支持：2024-01-15T10:30:00.000Z、2024-01-15T10:30:00+08:00、2024-01-15
    const iso8601Regex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/;

    if (!iso8601Regex.test(value)) {
      throw new ValidationError(
        '',
        FieldType.DATE,
        value,
        `Date field must be in ISO 8601 format (e.g., 2024-01-15T10:30:00.000Z or 2024-01-15)`
      );
    }

    // 验证是否为有效日期
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      throw new ValidationError(
        '',
        FieldType.DATE,
        value,
        `Date field contains an invalid date value`
      );
    }
  }

  /**
   * 验证成员类型
   */
  private validateMember(value: any): void {
    if (!Array.isArray(value)) {
      throw new ValidationError(
        '',
        FieldType.MEMBER,
        value,
        `Member field must be an array of user IDs`
      );
    }

    for (const item of value) {
      if (typeof item !== 'string') {
        throw new ValidationError(
          '',
          FieldType.MEMBER,
          value,
          `Member field must contain valid user ID strings`
        );
      }
    }
  }

  /**
   * 验证附件类型
   */
  private validateAttachment(value: any): void {
    if (!Array.isArray(value)) {
      throw new ValidationError(
        '',
        FieldType.ATTACHMENT,
        value,
        `Attachment field must be an array`
      );
    }

    for (const item of value) {
      if (typeof item !== 'object' || !item.id || !item.url) {
        throw new ValidationError(
          '',
          FieldType.ATTACHMENT,
          value,
          `Attachment field must contain valid attachment objects with id and url`
        );
      }
    }
  }

  /**
   * 验证关联记录类型
   */
  private validateLinkToRecord(value: any): void {
    // 预留：关联记录的数据结构为 { ids: string[], previews: [...] }
    if (typeof value !== 'object' || !value.ids || !Array.isArray(value.ids)) {
      throw new ValidationError(
        '',
        FieldType.LINK_TO_RECORD,
        value,
        `Link to record field must have structure: { ids: string[], previews: [...] }`
      );
    }

    for (const id of value.ids) {
      if (typeof id !== 'string') {
        throw new ValidationError(
          '',
          FieldType.LINK_TO_RECORD,
          value,
          `Link to record field IDs must be strings`
        );
      }
    }
  }
}
