import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Colors, FontSizes, Spacing, Radii } from '../theme';
import { PaymentService } from '../services/paymentService';
import { useUser } from '../contexts/UserContext';

const PaymentScreen = () => {
  const [loading, setLoading] = useState<string | null>(null);
  const [currentPlan, setCurrentPlan] = useState<string>('Free');
  const { user, refreshUser } = useUser();

  const plans = PaymentService.getPlans();

  useEffect(() => {
    if (user) {
      setCurrentPlan(user.status || 'Free');
    }
  }, [user]);

  const handleSubscribe = async (planId: string) => {
    if (planId === 'free') {
      Alert.alert('Free Plan', 'You are currently on the free plan. Upgrade to access more features!');
      return;
    }
    
    if (!user) {
      Alert.alert('Error', 'Please login to subscribe');
      return;
    }

    setLoading(planId);
    try {
      await PaymentService.initiateSubscription(user.id, planId as 'pro' | 'enterprise');
      await refreshUser();
      Alert.alert('Success!', `You have successfully subscribed to ${planId} plan!`);
    } catch (error: any) {
      Alert.alert('Payment Failed', error.message || 'Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const getPlanStatus = (planId: string) => {
    if (planId === 'free') return 'free';
    if (currentPlan.toLowerCase() === planId) return 'current';
    return 'upgrade';
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Choose Your Plan</Text>
        <Text style={styles.subtitle}>
          Start free, upgrade when you need more power
        </Text>
      </View>

      {/* Current Plan Badge */}
      <View style={styles.currentPlan}>
        <Text style={styles.currentPlanText}>
          Current Plan: <Text style={styles.planName}>{currentPlan}</Text>
        </Text>
      </View>

      {/* Plans */}
      {plans.map((plan) => {
        const planStatus = getPlanStatus(plan.id);
        
        return (
          <View
            key={plan.id}
            style={[
              styles.planCard,
              plan.popular && styles.popularPlan,
              planStatus === 'current' && styles.currentPlanCard
            ]}
          >
            {plan.popular && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularText}>MOST POPULAR</Text>
              </View>
            )}
            
            {planStatus === 'current' && (
              <View style={styles.currentBadge}>
                <Text style={styles.currentText}>CURRENT</Text>
              </View>
            )}

            <View style={styles.planHeader}>
              <Text style={styles.planName}>{plan.name}</Text>
              <Text style={styles.planPrice}>
                {plan.id === 'free' ? 'Free' : `₹${plan.price}`}
                {plan.id !== 'free' && <Text style={styles.planPeriod}>/{plan.period}</Text>}
              </Text>
            </View>
            
            <View style={styles.featuresList}>
              {plan.features.map((feature, index) => (
                <View key={index} style={styles.featureItem}>
                  <Text style={styles.featureIcon}>✓</Text>
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.subscribeButton,
                planStatus === 'free' && styles.freeButton,
                planStatus === 'current' && styles.currentButton,
                loading === plan.id && styles.loadingButton
              ]}
              onPress={() => handleSubscribe(plan.id)}
              disabled={loading === plan.id || planStatus === 'current'}
            >
              {loading === plan.id ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <Text style={[
                  styles.subscribeButtonText,
                  planStatus === 'free' && styles.freeButtonText,
                  planStatus === 'current' && styles.currentButtonText
                ]}>
                  {planStatus === 'current' ? 'Current Plan' : 
                   planStatus === 'free' ? 'Get Started' : 'Subscribe Now'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        );
      })}

      {/* Trust Indicators */}
      <View style={styles.trustSection}>
        <Text style={styles.trustTitle}>Trusted by Users Across India</Text>
        <View style={styles.trustGrid}>
          <Text style={styles.trustItem}>✓ Secure UPI & Card Payments</Text>
          <Text style={styles.trustItem}>✓ 7-day Money Back Guarantee</Text>
          <Text style={styles.trustItem}>✓ Cancel Anytime</Text>
          <Text style={styles.trustItem}>✓ GDPR Compliant</Text>
        </View>
      </View>

      {/* Security Notice */}
      <View style={styles.securityNotice}>
        <Text style={styles.securityText}>
          🔒 Your payment information is secure and encrypted. We use industry-standard security measures to protect your data.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.large,
    backgroundColor: Colors.card,
    marginBottom: Spacing.medium,
  },
  title: {
    fontSize: FontSizes.h1,
    color: Colors.text,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: Spacing.small,
  },
  subtitle: {
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  currentPlan: {
    backgroundColor: Colors.accent + '20',
    marginHorizontal: Spacing.large,
    marginBottom: Spacing.large,
    padding: Spacing.medium,
    borderRadius: Radii.medium,
    alignItems: 'center',
  },
  currentPlanText: {
    fontSize: FontSizes.body,
    color: Colors.text,
    fontWeight: '500',
  },
  planName: {
    fontWeight: 'bold',
    color: Colors.primary,
  },
  planCard: {
    backgroundColor: Colors.card,
    marginHorizontal: Spacing.large,
    marginBottom: Spacing.medium,
    borderRadius: Radii.large,
    padding: Spacing.large,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  popularPlan: {
    borderColor: Colors.accent,
  },
  currentPlanCard: {
    borderColor: Colors.primary,
  },
  popularBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.medium,
    paddingVertical: 6,
    borderRadius: Radii.small,
    position: 'absolute',
    top: -10,
    left: Spacing.large,
  },
  popularText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  currentBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.medium,
    paddingVertical: 4,
    borderRadius: Radii.small,
    position: 'absolute',
    top: -10,
    right: Spacing.large,
  },
  currentText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  planHeader: {
    marginBottom: Spacing.medium,
  },
  planPrice: {
    fontSize: 32,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  planPeriod: {
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
  },
  featuresList: {
    marginBottom: Spacing.large,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.small,
  },
  featureIcon: {
    color: Colors.accent,
    fontSize: FontSizes.body,
    fontWeight: 'bold',
    marginRight: Spacing.small,
    width: 20,
  },
  featureText: {
    fontSize: FontSizes.body,
    color: Colors.text,
    flex: 1,
  },
  subscribeButton: {
    backgroundColor: Colors.primary,
    padding: Spacing.medium,
    borderRadius: Radii.medium,
    alignItems: 'center',
  },
  freeButton: {
    backgroundColor: Colors.border,
  },
  currentButton: {
    backgroundColor: Colors.accent,
  },
  loadingButton: {
    opacity: 0.7,
  },
  subscribeButtonText: {
    color: Colors.white,
    fontSize: FontSizes.button,
    fontWeight: 'bold',
  },
  freeButtonText: {
    color: Colors.textSecondary,
  },
  currentButtonText: {
    color: Colors.white,
  },
  trustSection: {
    backgroundColor: Colors.card,
    margin: Spacing.large,
    padding: Spacing.large,
    borderRadius: Radii.large,
  },
  trustTitle: {
    fontSize: FontSizes.h2,
    color: Colors.text,
    fontWeight: 'bold',
    marginBottom: Spacing.medium,
    textAlign: 'center',
  },
  trustGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  trustItem: {
    fontSize: FontSizes.bodySecondary,
    color: Colors.textSecondary,
    width: '48%',
    marginBottom: Spacing.small,
  },
  securityNotice: {
    backgroundColor: Colors.card,
    margin: Spacing.large,
    padding: Spacing.medium,
    borderRadius: Radii.medium,
    borderLeftWidth: 4,
    borderLeftColor: Colors.accent,
  },
  securityText: {
    fontSize: FontSizes.bodySecondary,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});

export default PaymentScreen;