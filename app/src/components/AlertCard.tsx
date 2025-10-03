import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { Colors, Spacing, Radii, FontSizes } from '../theme';

interface EnhancedAlertCardProps {
  alert: any;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleStatus: () => void;
}

const EnhancedAlertCard: React.FC<EnhancedAlertCardProps> = ({
  alert,
  onPress,
  onEdit,
  onDelete,
  onToggleStatus
}) => {
  const isActive = alert.status === 'Active';
  const isProcessing = alert.metadata?.aiProcessing;

  const getStatusColor = () => {
    if (isProcessing) return Colors.secondary;
    return isActive ? Colors.accent : Colors.destructive;
  };

  const getStatusIcon = () => {
    if (isProcessing) return 'clock';
    return isActive ? 'play-circle' : 'pause-circle';
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {/* Status Indicator Bar */}
      <View style={[styles.statusBar, { backgroundColor: getStatusColor() }]} />
      
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.statusContainer}>
            <Icon 
              name={getStatusIcon()} 
              size={16} 
              color={getStatusColor()} 
            />
            <Text style={[styles.statusText, { color: getStatusColor() }]}>
              {isProcessing ? 'Processing' : alert.status}
            </Text>
          </View>
          
          <View style={styles.actions}>
            <TouchableOpacity onPress={onToggleStatus} style={styles.actionButton}>
              <Icon 
                name={isActive ? 'pause' : 'play'} 
                size={18} 
                color={Colors.textSecondary} 
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={onEdit} style={styles.actionButton}>
              <Icon name="edit-2" size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onDelete} style={styles.actionButton}>
              <Icon name="trash-2" size={18} color={Colors.destructive} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Alert Content */}
        <Text style={styles.queryText} numberOfLines={2}>
          {alert.rawQuery}
        </Text>

        {/* Metadata */}
        <View style={styles.metadata}>
          <View style={styles.metaItem}>
            <Icon name="target" size={14} color={Colors.primary} />
            <Text style={styles.metaText}>{alert.intent}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Icon name="tag" size={14} color={Colors.accent} />
            <Text style={styles.metaText}>{alert.entity}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.dateText}>
            Created {new Date(alert.createdAt).toLocaleDateString()}
          </Text>
          
          {alert.lastRunAt && (
            <Text style={styles.dateText}>
              Last checked: {new Date(alert.lastRunAt).toLocaleDateString()}
            </Text>
          )}
        </View>

        {/* Confidence Indicator */}
        {alert.metadata?.confidence && (
          <View style={styles.confidenceContainer}>
            <View style={styles.confidenceBar}>
              <View 
                style={[
                  styles.confidenceFill, 
                  { 
                    width: `${alert.metadata.confidence * 100}%`,
                    backgroundColor: alert.metadata.confidence > 0.7 ? Colors.accent : Colors.secondary
                  }
                ]} 
              />
            </View>
            <Text style={styles.confidenceText}>
              {Math.round(alert.metadata.confidence * 100)}% confidence
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radii.medium,
    marginBottom: Spacing.medium,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statusBar: {
    height: 4,
    width: '100%',
  },
  content: {
    padding: Spacing.medium,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.small,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: FontSizes.bodySecondary,
    fontWeight: '600',
    marginLeft: Spacing.small,
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: Spacing.small,
    marginLeft: Spacing.small,
  },
  queryText: {
    fontSize: FontSizes.body,
    color: Colors.text,
    fontWeight: '600',
    marginBottom: Spacing.medium,
    lineHeight: 22,
  },
  metadata: {
    flexDirection: 'row',
    marginBottom: Spacing.medium,
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: Spacing.large,
    marginBottom: Spacing.small,
  },
  metaText: {
    fontSize: FontSizes.bodySecondary,
    color: Colors.textSecondary,
    marginLeft: Spacing.small,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.small,
  },
  dateText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  confidenceContainer: {
    marginTop: Spacing.small,
  },
  confidenceBar: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  confidenceFill: {
    height: '100%',
    borderRadius: 2,
  },
  confidenceText: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});

export default EnhancedAlertCard;