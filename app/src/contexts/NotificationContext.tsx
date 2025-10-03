import React, { createContext, useState, useContext, useEffect, FC, useCallback } from 'react';
import { databases, DATABASE_ID, NOTIFICATIONS_COLLECTION_ID } from '../appwrite';
import { Query } from 'appwrite';
import { useUser } from './UserContext';
import { Linking, Alert } from 'react-native';
import { NotificationService } from '../services/notificationService';

interface Notification {
  $id: string;
  userId: string;
  alertId: string;
  title: string;
  message: string;
  sourceUrl?: string;
  sourceType: string;
  confidence: number;
  status: 'unread' | 'read';
  metadata?: string;
  $createdAt: string;
  $updatedAt: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  refreshNotifications: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  openNotificationUrl: (url: string) => Promise<void>;
  createNotification: (data: any) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useUser();

  const refreshNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setError(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const userNotifications = await NotificationService.getUserNotifications(user.id);
      setNotifications(userNotifications);
    } catch (err: any) {
      console.error('❌ Error fetching notifications:', err);
      setError('Failed to load notifications. Please try again.');
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const markAsRead = async (notificationId: string) => {
    try {
      await NotificationService.markAsRead(notificationId);
      
      setNotifications(prev =>
        prev.map(notification =>
          notification.$id === notificationId
            ? { ...notification, status: 'read' }
            : notification
        )
      );
    } catch (err: any) {
      console.error('Error marking notification as read:', err);
      Alert.alert('Error', 'Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      if (!user) return;
      
      await NotificationService.markAllAsRead(user.id);
      
      setNotifications(prev =>
        prev.map(notification => ({ ...notification, status: 'read' }))
      );
    } catch (err: any) {
      console.error('Error marking all notifications as read:', err);
      Alert.alert('Error', 'Failed to mark all notifications as read');
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      await NotificationService.deleteNotification(notificationId);
      
      setNotifications(prev =>
        prev.filter(notification => notification.$id !== notificationId)
      );
    } catch (err: any) {
      console.error('Error deleting notification:', err);
      Alert.alert('Error', 'Failed to delete notification');
    }
  };

  const openNotificationUrl = async (url: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open this URL');
      }
    } catch (err: any) {
      console.error('Error opening URL:', err);
      Alert.alert('Error', 'Failed to open URL');
    }
  };

  const createNotification = async (data: any) => {
    try {
      if (!user) return;
      
      const notification = await NotificationService.createNotification({
        ...data,
        userId: user.id
      });
      
      setNotifications(prev => [notification, ...prev]);
    } catch (err: any) {
      console.error('Error creating notification:', err);
    }
  };

  const unreadCount = notifications.filter(n => n.status === 'unread').length;

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  const contextValue: NotificationContextType = {
    notifications,
    unreadCount,
    loading,
    error,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    openNotificationUrl,
    createNotification,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};