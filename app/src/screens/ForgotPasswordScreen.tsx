import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackScreenProps } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Feather';
import { useUser } from '../contexts/UserContext'; // FIXED PATH
import { Colors, Spacing, Radii, FontSizes } from '../theme';

type ForgotPasswordProps = StackScreenProps<any, 'ForgotPassword'>;

const ForgotPasswordScreen: React.FC<ForgotPasswordProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useUser();

  const handleResetPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email);
      Alert.alert(
        'Check Your Email',
        'If an account exists with this email, you will receive password reset instructions shortly.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Auth')
          }
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'Email Sent',
        'If an account exists with this email, you will receive password reset instructions shortly.',
        [{ text: 'OK', onPress: () => navigation.navigate('Auth') }]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Icon name="arrow-left" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Reset Password</Text>
            <View style={styles.placeholder} />
          </View>

          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Icon name="lock" size={64} color={Colors.primary} />
            </View>

            <Text style={styles.title}>Forgot Password?</Text>
            <Text style={styles.subtitle}>
              Enter your email address and we'll send you instructions to reset your password.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your email address"
              placeholderTextColor={Colors.placeholder}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
              editable={!loading}
            />

            <TouchableOpacity
              style={[
                styles.button,
                (!email.trim() || loading) && styles.buttonDisabled
              ]}
              onPress={handleResetPassword}
              disabled={!email.trim() || loading}
            >
              {loading ? (
                <Text style={styles.buttonText}>Sending Instructions...</Text>
              ) : (
                <Text style={styles.buttonText}>Send Reset Instructions</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backToLogin}
              onPress={() => navigation.navigate('Auth')}
              disabled={loading}
            >
              <Text style={styles.backToLoginText}>
                ← Back to Login
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background
  },
  container: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.large
  },
  backButton: {
    padding: Spacing.small
  },
  headerTitle: {
    fontSize: FontSizes.h2,
    fontWeight: 'bold',
    color: Colors.text
  },
  placeholder: {
    width: 40
  },
  content: {
    flex: 1,
    padding: Spacing.large,
    justifyContent: 'center'
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xLarge
  },
  title: {
    fontSize: FontSizes.h1,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.small,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xLarge,
    lineHeight: 22
  },
  input: {
    backgroundColor: Colors.card,
    borderRadius: Radii.medium,
    padding: Spacing.medium,
    color: Colors.text,
    fontSize: FontSizes.body,
    marginBottom: Spacing.large,
    borderWidth: 1,
    borderColor: Colors.border
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.medium,
    padding: Spacing.medium,
    alignItems: 'center',
    marginBottom: Spacing.large
  },
  buttonDisabled: {
    backgroundColor: Colors.border,
    opacity: 0.6
  },
  buttonText: {
    color: Colors.white,
    fontSize: FontSizes.button,
    fontWeight: 'bold'
  },
  backToLogin: {
    alignItems: 'center',
    padding: Spacing.small
  },
  backToLoginText: {
    color: Colors.primary,
    fontSize: FontSizes.body,
    fontWeight: '500'
  }
});

export default ForgotPasswordScreen;