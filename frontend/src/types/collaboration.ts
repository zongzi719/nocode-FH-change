/**
 * 协作相关的类型定义
 */

export interface User {
  id: string;
  name: string;
  color: string;
  avatar?: string;
}

export interface CellFocus {
  userId: string;
  userName: string;
  userColor: string;
  recordId: string;
  fieldId: string;
  timestamp: number;
}

export interface CollaborationEvent {
  type: 'FOCUS_CHANGE' | 'DATA_UPDATE' | 'ROW_ADD' | 'ROW_DELETE';
  payload: any;
  userId: string;
  timestamp: number;
}

export interface FocusChangeEvent {
  type: 'FOCUS_CHANGE';
  payload: {
    recordId: string | null;
    fieldId: string | null;
  };
  userId: string;
  userName: string;
  userColor: string;
  timestamp: number;
}

export interface DataUpdateEvent {
  type: 'DATA_UPDATE';
  payload: {
    recordId: string;
    data: Record<string, any>;
  };
  userId: string;
  timestamp: number;
}

export interface RowAddEvent {
  type: 'ROW_ADD';
  payload: {
    record: any;
  };
  userId: string;
  timestamp: number;
}

export interface RowDeleteEvent {
  type: 'ROW_DELETE';
  payload: {
    recordIds: string[];
  };
  userId: string;
  timestamp: number;
}

// Mock 用户定义
export const MOCK_USERS: User[] = [
  {
    id: 'user-a',
    name: '张三',
    color: '#3b82f6',
    avatar: '张',
  },
  {
    id: 'user-b',
    name: '李四',
    color: '#10b981',
    avatar: '李',
  },
  {
    id: 'user-c',
    name: '王五',
    color: '#f59e0b',
    avatar: '王',
  },
];
