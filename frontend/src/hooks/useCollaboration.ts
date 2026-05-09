import { useState, useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useCollaboration } from '@/contexts/CollaborationContext';
import type {
  CellFocus,
  CollaborationEvent,
  FocusChangeEvent,
  DataUpdateEvent,
  RowAddEvent,
  RowDeleteEvent,
} from '@/contexts/CollaborationContext';

const CHANNEL_NAME = 'fs1-bitable-collaboration';

export const useCollaborationSync = (tableId: string) => {
  const { currentUser } = useCollaboration();
  const queryClient = useQueryClient();
  const [cellFocuses, setCellFocuses] = useState<Map<string, CellFocus>>(new Map());
  const channelRef = useRef<BroadcastChannel | null>(null);

  // 定义处理函数（在 useEffect 之前）
  const handleFocusChange = useCallback((event: FocusChangeEvent) => {
    const { payload, userId, userName, userColor, timestamp } = event;
    const { recordId, fieldId } = payload;

    setCellFocuses((prev) => {
      const next = new Map(prev);

      // 如果用户移除了焦点（recordId 和 fieldId 都为 null），则删除该焦点
      if (recordId === null || fieldId === null) {
        // 删除该用户的所有焦点
        for (const [key, focus] of next.entries()) {
          if (focus.userId === userId) {
            next.delete(key);
          }
        }
      } else {
        // 否则，更新或添加焦点
        const key = `${recordId}-${fieldId}`;
        next.set(key, {
          userId,
          userName,
          userColor,
          recordId,
          fieldId,
          timestamp,
        });
      }

      return next;
    });
  }, []);

  const handleDataUpdate = useCallback((event: DataUpdateEvent) => {
    console.log('=== Data Update Event Received ===');
    console.log('Event:', event);
    console.log('Invalidating query:', ['tableRecords', tableId]);

    // 触发数据更新通知
    window.dispatchEvent(
      new CustomEvent('collaboration-data-update', {
        detail: event,
      })
    );

    // 刷新 TanStack Query 缓存，触发数据重新获取
    queryClient.invalidateQueries({ queryKey: ['tableRecords', tableId] });
  }, [tableId, queryClient]);

  const handleRowAdd = useCallback((event: RowAddEvent) => {
    console.log('=== Row Add Event Received ===');
    console.log('Event:', event);
    console.log('Invalidating query:', ['tableRecords', tableId]);

    // 触发行添加通知
    window.dispatchEvent(
      new CustomEvent('collaboration-row-add', {
        detail: event,
      })
    );

    // 刷新 TanStack Query 缓存，触发数据重新获取
    queryClient.invalidateQueries({ queryKey: ['tableRecords', tableId] });
  }, [tableId, queryClient]);

  const handleRowDelete = useCallback((event: RowDeleteEvent) => {
    console.log('=== Row Delete Event Received ===');
    console.log('Event:', event);
    console.log('Invalidating query:', ['tableRecords', tableId]);

    // 触发行删除通知
    window.dispatchEvent(
      new CustomEvent('collaboration-row-delete', {
        detail: event,
      })
    );

    // 刷新 TanStack Query 缓存，触发数据重新获取
    queryClient.invalidateQueries({ queryKey: ['tableRecords', tableId] });
  }, [tableId, queryClient]);

  // 初始化 BroadcastChannel
  useEffect(() => {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = channel;

    // 监听其他 Tab 发送的消息
    channel.onmessage = (event) => {
      const collaborationEvent = event.data as CollaborationEvent;

      // 忽略自己发送的消息
      if (collaborationEvent.userId === currentUser.id) {
        return;
      }

      switch (collaborationEvent.type) {
        case 'FOCUS_CHANGE':
          handleFocusChange(collaborationEvent as FocusChangeEvent);
          break;
        case 'DATA_UPDATE':
          handleDataUpdate(collaborationEvent as DataUpdateEvent);
          break;
        case 'ROW_ADD':
          handleRowAdd(collaborationEvent as RowAddEvent);
          break;
        case 'ROW_DELETE':
          handleRowDelete(collaborationEvent as RowDeleteEvent);
          break;
      }
    };

    return () => {
      channel.close();
    };
  }, [currentUser.id, handleFocusChange, handleDataUpdate, handleRowAdd, handleRowDelete]);

  // 发送焦点变更事件
  const broadcastFocusChange = useCallback(
    (recordId: string | null, fieldId: string | null) => {
      const event: FocusChangeEvent = {
        type: 'FOCUS_CHANGE',
        payload: { recordId, fieldId },
        userId: currentUser.id,
        userName: currentUser.name,
        userColor: currentUser.color,
        timestamp: Date.now(),
      };

      channelRef.current?.postMessage(event);

      // 同时更新本地状态
      if (recordId && fieldId) {
        const key = `${recordId}-${fieldId}`;
        setCellFocuses((prev) => {
          const next = new Map(prev);
          next.set(key, {
            userId: currentUser.id,
            userName: currentUser.name,
            userColor: currentUser.color,
            recordId,
            fieldId,
            timestamp: Date.now(),
          });
          return next;
        });
      }
    },
    [currentUser]
  );

  // 发送数据更新事件
  const broadcastDataUpdate = useCallback(
    (recordId: string, data: Record<string, any>) => {
      console.log('=== Broadcasting Data Update ===');
      console.log('Record ID:', recordId);
      console.log('Data:', data);

      const event: DataUpdateEvent = {
        type: 'DATA_UPDATE',
        payload: { recordId, data },
        userId: currentUser.id,
        timestamp: Date.now(),
      };

      channelRef.current?.postMessage(event);
      console.log('Event sent via BroadcastChannel');
    },
    [currentUser.id]
  );

  // 发送添加行事件
  const broadcastRowAdd = useCallback(
    (record: any) => {
      console.log('=== Broadcasting Row Add ===');
      console.log('Record:', record);

      const event: RowAddEvent = {
        type: 'ROW_ADD',
        payload: { record },
        userId: currentUser.id,
        timestamp: Date.now(),
      };

      channelRef.current?.postMessage(event);
      console.log('Event sent via BroadcastChannel');
    },
    [currentUser.id]
  );

  // 发送删除行事件
  const broadcastRowDelete = useCallback(
    (recordIds: string[]) => {
      console.log('=== Broadcasting Row Delete ===');
      console.log('Record IDs:', recordIds);

      const event: RowDeleteEvent = {
        type: 'ROW_DELETE',
        payload: { recordIds },
        userId: currentUser.id,
        timestamp: Date.now(),
      };

      channelRef.current?.postMessage(event);
      console.log('Event sent via BroadcastChannel');
    },
    [currentUser.id]
  );

  // 获取某个单元格的焦点信息（排除当前用户）
  const getCellFocus = useCallback(
    (recordId: string, fieldId: string): CellFocus | undefined => {
      const key = `${recordId}-${fieldId}`;
      const focus = cellFocuses.get(key);

      // 如果有焦点，但焦点是当前用户的，则返回 undefined（不显示）
      if (focus && focus.userId === currentUser.id) {
        return undefined;
      }

      return focus;
    },
    [cellFocuses, currentUser.id]
  );

  return {
    cellFocuses,
    getCellFocus,
    broadcastFocusChange,
    broadcastDataUpdate,
    broadcastRowAdd,
    broadcastRowDelete,
  };
};
