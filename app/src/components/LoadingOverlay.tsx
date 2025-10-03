import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Dimensions } from 'react-native';
import { Colors, Spacing, FontSizes } from '../theme';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
  type?: 'default' | 'processing' | 'success' | 'error';
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ 
  visible, 
  message = 'Loading...',
  type = 'default'
}) => {
  if (!visible) return null;

  const getColor = () => {
    switch (type) {
      case 'success': return Colors.accent;
      case 'error': return Colors.destructive;
      case 'processing': return Colors.primary;
      default: return Colors.primary;
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success': return '✓';
      case 'error': return '✕';
      default: return null;
    }
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        {getIcon() ? (
          <Text style={[styles.icon, { color: getColor() }]}>{getIcon()}</Text>
        ) : (
          <ActivityIndicator size="large" color={getColor()} />
        )}
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    backgroundColor: Colors.card,
    padding: Spacing.xLarge,
    borderRadius: 20,
    alignItems: 'center',
    minWidth: 200,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  icon: {
    fontSize: 48,
    marginBottom: Spacing.medium,
  },
  message: {
    fontSize: FontSizes.body,
    color: Colors.text,
    textAlign: 'center',
    marginTop: Spacing.medium,
  },
});

export default LoadingOverlay;