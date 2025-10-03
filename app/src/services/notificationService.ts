import { databases, NOTIFICATIONS_COLLECTION_ID, DATABASE_ID, Query, functions } from '../appwrite';
import { Platform } from 'react-native';

export interface Notification {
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

export class NotificationService {
  /**
   * Create a new notification
   */
  static async createNotification(notificationData: {
    userId: string;
    alertId: string;
    title: string;
    message: string;
    sourceUrl?: string;
    sourceType: string;
    confidence: number;
    metadata?: any;
  }): Promise<Notification> {
    try {
      console.log('📢 Creating notification:', notificationData.title);

      const result = await databases.createDocument(
        DATABASE_ID,
        NOTIFICATIONS_COLLECTION_ID,
        'unique()',
        {
          ...notificationData,
          status: 'unread',
          metadata: JSON.stringify(notificationData.metadata || {
            createdAt: new Date().toISOString(),
            platform: Platform.OS,
            type: 'alert_update'
          })
        }
      );

      console.log('✅ Notification created:', result.$id);

      // Trigger push notification if enabled
      await this.triggerPushNotification(notificationData);

      return result as Notification;
    } catch (error: any) {
      console.error('❌ Failed to create notification:', error);
      throw new Error(`Failed to create notification: ${error.message}`);
    }
  }

  /**
   * Get user notifications with pagination
   */
  static async getUserNotifications(userId: string, limit: number = 50, offset: number = 0): Promise<Notification[]> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        NOTIFICATIONS_COLLECTION_ID,
        [
          Query.equal('userId', userId),
          Query.orderDesc('$createdAt'),
          Query.limit(limit),
          Query.offset(offset)
        ]
      );
      
      return response.documents as Notification[];
    } catch (error: any) {
      console.error('❌ Error fetching notifications:', error);
      throw new Error(`Failed to fetch notifications: ${error.message}`);
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string): Promise<void> {
    try {
      await databases.updateDocument(
        DATABASE_ID,
        NOTIFICATIONS_COLLECTION_ID,
        notificationId,
        { 
          status: 'read',
          $updatedAt: new Date().toISOString()
        }
      );
      console.log('✅ Notification marked as read:', notificationId);
    } catch (error: any) {
      console.error('❌ Error marking notification as read:', error);
      throw new Error(`Failed to mark notification as read: ${error.message}`);
    }
  }

  /**
   * Mark all user notifications as read
   */
  static async markAllAsRead(userId: string): Promise<void> {
    try {
      const notifications = await this.getUserNotifications(userId, 100);
      const unreadNotifications = notifications.filter(n => n.status === 'unread');
      
      console.log(`📝 Marking ${unreadNotifications.length} notifications as read`);

      const updatePromises = unreadNotifications.map(notification =>
        this.markAsRead(notification.$id)
      );
      
      await Promise.all(updatePromises);
      
      console.log('✅ All notifications marked as read');
    } catch (error: any) {
      console.error('❌ Error marking all notifications as read:', error);
      throw new Error(`Failed to mark all notifications as read: ${error.message}`);
    }
  }

  /**
   * Get unread notifications count
   */
  static async getUnreadCount(userId: string): Promise<number> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        NOTIFICATIONS_COLLECTION_ID,
        [
          Query.equal('userId', userId),
          Query.equal('status', 'unread')
        ]
      );
      return response.total;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  /**
   * Delete a notification
   */
  static async deleteNotification(notificationId: string): Promise<void> {
    try {
      await databases.deleteDocument(DATABASE_ID, NOTIFICATIONS_COLLECTION_ID, notificationId);
      console.log('✅ Notification deleted:', notificationId);
    } catch (error: any) {
      console.error('❌ Error deleting notification:', error);
      throw new Error(`Failed to delete notification: ${error.message}`);
    }
  }

  /**
   * Batch create notifications for monitoring system
   */
  static async createMonitoringNotifications(alerts: any[]): Promise<void> {
    try {
      console.log(`📊 Creating monitoring notifications for ${alerts.length} alerts`);

      for (const alert of alerts) {
        await this.createNotification({
          userId: alert.userId,
          alertId: alert.$id,
          title: `Monitoring Started: ${alert.rawQuery}`,
          message: `HeadsUp is now actively monitoring "${alert.rawQuery}" for updates. We'll notify you when we find relevant information.`,
          sourceType: 'system',
          confidence: 0.9,
          metadata: {
            type: 'monitoring_started',
            alertQuery: alert.rawQuery,
            monitoringStarted: new Date().toISOString(),
            alertIntent: alert.intent,
            alertEntity: alert.entity,
            confidence: 0.9
          }
        });
      }

      console.log('✅ Monitoring notifications created successfully');
    } catch (error) {
      console.error('❌ Batch notification creation failed:', error);
    }
  }

  /**
   * Create alert processing notification
   */
  static async createAlertProcessingNotification(userId: string, alertId: string, query: string): Promise<void> {
    try {
      await this.createNotification({
        userId,
        alertId,
        title: 'Alert Processing Started',
        message: `We're processing your alert: "${query}". This may take a few moments.`,
        sourceType: 'system',
        confidence: 0.8,
        metadata: {
          type: 'alert_processing',
          alertQuery: query,
          processingStarted: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Error creating processing notification:', error);
    }
  }

  /**
   * Create alert processed notification
   */
  static async createAlertProcessedNotification(userId: string, alertId: string, query: string, intent: string, entity: string): Promise<void> {
    try {
      await this.createNotification({
        userId,
        alertId,
        title: 'Alert Ready for Monitoring',
        message: `Your alert "${query}" is now active! We'll monitor for ${intent} related to ${entity}.`,
        sourceType: 'system', 
        confidence: 0.9,
        metadata: {
          type: 'alert_processed',
          alertQuery: query,
          intent,
          entity,
          processedAt: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Error creating processed notification:', error);
    }
  }

  /**
   * Trigger push notification (Appwrite Function)
   */
  private static async triggerPushNotification(notificationData: any): Promise<void> {
    try {
      // This would call an Appwrite Function that handles push notifications
      // For now, we'll just log it
      console.log('📲 Push notification triggered:', {
        title: notificationData.title,
        message: notificationData.message,
        userId: notificationData.userId
      });

      // In production, you would call an Appwrite Function like:
      // await functions.createExecution('send-push-notification', JSON.stringify(notificationData));
      
    } catch (error) {
      console.error('Push notification trigger failed:', error);
      // Don't throw error - push notifications are optional
    }
  }

  /**
   * Search notifications by keyword
   */
  static async searchNotifications(userId: string, searchTerm: string): Promise<Notification[]> {
    try {
      // Since Appwrite doesn't have full-text search, we'll filter client-side
      const allNotifications = await this.getUserNotifications(userId, 100);
      
      return allNotifications.filter(notification => 
        notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notification.message.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } catch (error) {
      console.error('Error searching notifications:', error);
      return [];
    }
  }

  /**
   * Get notifications by type
   */
  static async getNotificationsByType(userId: string, type: string): Promise<Notification[]> {
    try {
      const allNotifications = await this.getUserNotifications(userId, 100);
      
      return allNotifications.filter(notification => {
        try {
          const metadata = notification.metadata ? JSON.parse(notification.metadata) : {};
          return metadata.type === type;
        } catch {
          return false;
        }
      });
    } catch (error) {
      console.error('Error getting notifications by type:', error);
      return [];
    }
  }
}