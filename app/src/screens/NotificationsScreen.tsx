import React, { FC, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  Alert,
  TextInput,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackScreenProps } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Feather';
import { useNotifications } from '../contexts/NotificationContext';
import { Colors, Spacing, Radii, FontSizes } from '../theme';

type NotificationsScreenProps = StackScreenProps<any, 'Notifications'>;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.large,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
  },
  iconButton: { padding: Spacing.small },
  headerTitle: { fontSize: FontSizes.h2, fontWeight: 'bold', color: Colors.text },
  container: {
    flex: 1,
  },
  searchContainer: {
    padding: Spacing.medium,
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchInput: {
    backgroundColor: Colors.background,
    borderRadius: Radii.medium,
    padding: Spacing.medium,
    color: Colors.text,
    fontSize: FontSizes.body,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterContainer: {
    flexDirection: 'row',
    padding: Spacing.medium,
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
    borderRadius: Radii.medium,
    marginRight: Spacing.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: FontSizes.bodySecondary,
    color: Colors.text,
    marginLeft: Spacing.small,
  },
  filterTextActive: {
    color: Colors.white,
  },
  notificationCard: {
    backgroundColor: Colors.card,
    padding: Spacing.medium,
    marginHorizontal: Spacing.medium,
    marginVertical: Spacing.small,
    borderRadius: Radii.medium,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  unreadCard: {
    borderLeftColor: Colors.accent,
    backgroundColor: Colors.card + 'DD',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.small,
  },
  notificationTitle: {
    fontSize: FontSizes.body,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
    marginRight: Spacing.small,
  },
  confidenceBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.small,
    paddingVertical: 2,
    borderRadius: Radii.small,
    minWidth: 40,
    alignItems: 'center',
  },
  confidenceText: {
    fontSize: FontSizes.bodySecondary,
    color: Colors.white,
    fontWeight: 'bold',
  },
  notificationMessage: {
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.small,
    lineHeight: 20,
  },
  notificationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.small,
    marginTop: Spacing.small,
  },
  sourceType: {
    fontSize: FontSizes.bodySecondary,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  dateText: {
    fontSize: FontSizes.bodySecondary,
    color: Colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: Spacing.xLarge,
    padding: Spacing.large,
  },
  emptyText: {
    fontSize: FontSizes.h2,
    color: Colors.text,
    fontWeight: '600',
    marginBottom: Spacing.small,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: FontSizes.bodySecondary,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Spacing.medium,
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: Spacing.medium,
    borderRadius: Radii.medium,
    flex: 1,
    marginHorizontal: Spacing.small,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionButtonText: {
    color: Colors.primary,
    fontSize: FontSizes.body,
    fontWeight: '500',
    marginLeft: Spacing.small,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.card,
    borderRadius: Radii.large,
    padding: Spacing.large,
    margin: Spacing.large,
    width: '80%',
  },
  modalTitle: {
    fontSize: FontSizes.h2,
    color: Colors.text,
    fontWeight: 'bold',
    marginBottom: Spacing.medium,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.large,
  },
  modalButton: {
    flex: 1,
    padding: Spacing.medium,
    borderRadius: Radii.medium,
    alignItems: 'center',
    marginHorizontal: Spacing.small,
  },
  modalButtonPrimary: {
    backgroundColor: Colors.primary,
  },
  modalButtonSecondary: {
    backgroundColor: Colors.border,
  },
  modalButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
  modalButtonTextSecondary: {
    color: Colors.text,
  },
});

const NotificationCard: FC<{ notification: any }> = ({ notification }) => {
  const { markAsRead, deleteNotification, openNotificationUrl } = useNotifications();
  const isUnread = notification.status === 'unread';
  const [showActions, setShowActions] = useState(false);

  const handlePress = async () => {
    if (isUnread) {
      await markAsRead(notification.$id);
    }
    
    if (notification.sourceUrl) {
      await openNotificationUrl(notification.sourceUrl);
    }
  };

  const handleLongPress = () => {
    setShowActions(true);
  };

  const handleAction = async (action: 'read' | 'delete') => {
    setShowActions(false);
    
    if (action === 'read' && isUnread) {
      await markAsRead(notification.$id);
    } else if (action === 'delete') {
      Alert.alert(
        'Delete Notification',
        'Are you sure you want to delete this notification?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', onPress: () => deleteNotification(notification.$id), style: 'destructive' }
        ]
      );
    }
  };

  const getMetadata = () => {
    try {
      return notification.metadata ? JSON.parse(notification.metadata) : {};
    } catch {
      return {};
    }
  };

  const metadata = getMetadata();

  return (
    <>
      <TouchableOpacity
        style={[
          styles.notificationCard,
          isUnread && styles.unreadCard
        ]}
        onPress={handlePress}
        onLongPress={handleLongPress}
        delayLongPress={500}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.notificationTitle} numberOfLines={2}>
            {notification.title}
          </Text>
          <View style={styles.confidenceBadge}>
            <Text style={styles.confidenceText}>
              {Math.round(notification.confidence * 100)}%
            </Text>
          </View>
        </View>
        
        <Text style={styles.notificationMessage}>
          {notification.message}
        </Text>
        
        {metadata.type && (
          <Text style={styles.sourceType}>
            Type: {metadata.type}
          </Text>
        )}
        
        <View style={styles.notificationFooter}>
          <Text style={styles.dateText}>
            {new Date(notification.$createdAt).toLocaleDateString()}
          </Text>
          <Text style={styles.dateText}>
            {new Date(notification.$createdAt).toLocaleTimeString()}
          </Text>
        </View>
      </TouchableOpacity>

      <Modal
        visible={showActions}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowActions(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowActions(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Notification Actions</Text>
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.modalButtonPrimary]}
              onPress={() => handleAction('read')}
              disabled={!isUnread}
            >
              <Text style={styles.modalButtonText}>
                {isUnread ? 'Mark as Read' : 'Already Read'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.modalButtonSecondary]}
              onPress={() => handleAction('delete')}
            >
              <Text style={styles.modalButtonTextSecondary}>Delete</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const NotificationsScreen: FC<NotificationsScreenProps> = ({ navigation }) => {
  const { 
    notifications, 
    loading, 
    refreshNotifications, 
    markAllAsRead,
    unreadCount 
  } = useNotifications();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'system' | 'alert'>('all');
  const [showMarkAllModal, setShowMarkAllModal] = useState(false);

  const onRefresh = () => {
    refreshNotifications();
  };

  const filteredNotifications = notifications.filter(notification => {
    // Search filter
    const matchesSearch = searchQuery === '' || 
      notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    const matchesStatus = filter === 'all' || 
      (filter === 'unread' && notification.status === 'unread') ||
      (filter === 'system' && notification.sourceType === 'system') ||
      (filter === 'alert' && notification.sourceType !== 'system');
    
    return matchesSearch && matchesStatus;
  });

  const handleMarkAllAsRead = () => {
    setShowMarkAllModal(false);
    if (unreadCount > 0) {
      markAllAsRead();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle='light-content' />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <Icon name="arrow-left" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
        </Text>
        <TouchableOpacity onPress={onRefresh} style={styles.iconButton}>
          <Icon name="refresh-cw" size={20} color={Colors.text} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search notifications..."
          placeholderTextColor={Colors.placeholder}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Icon name="list" size={16} color={filter === 'all' ? Colors.white : Colors.text} />
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'unread' && styles.filterButtonActive]}
          onPress={() => setFilter('unread')}
        >
          <Icon name="bell" size={16} color={filter === 'unread' ? Colors.white : Colors.text} />
          <Text style={[styles.filterText, filter === 'unread' && styles.filterTextActive]}>
            Unread
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'system' && styles.filterButtonActive]}
          onPress={() => setFilter('system')}
        >
          <Icon name="settings" size={16} color={filter === 'system' ? Colors.white : Colors.text} />
          <Text style={[styles.filterText, filter === 'system' && styles.filterTextActive]}>
            System
          </Text>
        </TouchableOpacity>
      </View>

      {unreadCount > 0 && (
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => setShowMarkAllModal(true)}
          >
            <Icon name="check-circle" size={18} color={Colors.primary} />
            <Text style={styles.actionButtonText}>Mark All Read</Text>
          </TouchableOpacity>
        </View>
      )}
      
      <ScrollView 
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        {filteredNotifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="bell" size={48} color={Colors.placeholder} style={{marginBottom: Spacing.small}} />
            <Text style={styles.emptyText}>
              {searchQuery ? 'No matching notifications' : 'No notifications yet'}
            </Text>
            <Text style={styles.emptySubtext}>
              {searchQuery 
                ? 'Try adjusting your search terms'
                : 'When we find updates matching your alerts, they\'ll appear here.'
              }
            </Text>
          </View>
        ) : (
          filteredNotifications.map((notification) => (
            <NotificationCard key={notification.$id} notification={notification} />
          ))
        )}
      </ScrollView>

      {/* Mark All Read Modal */}
      <Modal
        visible={showMarkAllModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowMarkAllModal(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMarkAllModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Mark All as Read?</Text>
            <Text style={{color: Colors.textSecondary, textAlign: 'center'}}>
              This will mark all {unreadCount} unread notifications as read.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setShowMarkAllModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={handleMarkAllAsRead}
              >
                <Text style={styles.modalButtonText}>Mark All Read</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

export default NotificationsScreen;