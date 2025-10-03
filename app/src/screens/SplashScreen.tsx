import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors, Spacing, FontSizes } from '../theme';

const SplashScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>HeadsUp</Text>
      <Text style={styles.subtitle}>AI-Powered Alert System</Text>
      <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: FontSizes.h1 * 1.5,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: Spacing.small,
  },
  subtitle: {
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.xLarge,
  },
  loader: {
    marginTop: Spacing.large,
  },
});

export default SplashScreen;