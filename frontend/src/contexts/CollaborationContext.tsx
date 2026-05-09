import React, { createContext, useContext, useState, ReactNode } from 'react';

// 直接在这里定义所有协作相关的类型，避免导入问题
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

interface CollaborationContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  switchUser: () => void;
}

const CollaborationContext = createContext<CollaborationContextType | undefined>(undefined);

export const useCollaboration = () => {
  const context = useContext(CollaborationContext);
  if (!context) {
    throw new Error('useCollaboration must be used within CollaborationProvider');
  }
  return context;
};

interface CollaborationProviderProps {
  children: ReactNode;
}

export const CollaborationProvider: React.FC<CollaborationProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(() => {
    // 从 localStorage 读取当前用户，默认为 User A
    const savedUserId = localStorage.getItem('currentUserId');
    const savedUserIndex = MOCK_USERS.findIndex(u => u.id === savedUserId);
    return savedUserIndex >= 0 ? MOCK_USERS[savedUserIndex] : MOCK_USERS[0];
  });

  const switchUser = () => {
    // 循环切换用户
    const currentIndex = MOCK_USERS.findIndex(u => u.id === currentUser.id);
    const nextIndex = (currentIndex + 1) % MOCK_USERS.length;
    const nextUser = MOCK_USERS[nextIndex];
    setCurrentUser(nextUser);
    localStorage.setItem('currentUserId', nextUser.id);
  };

  return (
    <CollaborationContext.Provider value={{ currentUser, setCurrentUser, switchUser }}>
      {children}
    </CollaborationContext.Provider>
  );
};
