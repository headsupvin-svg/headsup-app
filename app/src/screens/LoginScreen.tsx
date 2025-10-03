// ===== FILE: app/src/screens/LoginScreen.tsx (Standardized Component Name) =====

import React, { FC, useState } from 'react';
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
import { StackScreenProps } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Feather';
import { Spacing, Radii, FontSizes, Colors } from '../theme/theme'; // Use full path for clarity
import { useAuth } from '../contexts/AuthContext'; 

// Renamed the component internally from AuthScreen to LoginScreen
const LoginScreen: FC<StackScreenProps<any, 'Login'>> = ({ navigation }) => {
  const { login, register, isLoading: loading } = useAuth(); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string; name?: string }>({});

  const validateForm = () => {
    const newErrors: { email?: string; password?: string; name?: string } = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!isLogin && !name.trim()) {
      newErrors.name = 'Name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAuth = async () => {
    if (!validateForm()) return;

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, name.trim()); 
      }
    } catch (error) {
      // Error handling done in AuthContext
    }
  };

  const clearErrors = () => {
    setErrors({});
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>
            {isLogin ? 'Welcome Back' : 'Join HeadsUp'}
          </Text>
          <Text style={styles.subtitle}>
            {isLogin ? 'Sign in to your account' : 'Create your account to get started'}
          </Text>

          {!isLogin && (
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              placeholder="Full Name"
              placeholderTextColor={Colors.placeholder}
              value={name}
              onChangeText={(text) => {
                setName(text);
                clearErrors();
              }}
              editable={!loading}
            />
          )}

          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            placeholder="Email Address"
            placeholderTextColor={Colors.placeholder}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              clearErrors();
            }}
            editable={!loading}
          />

          <TextInput
            style={[styles.input, errors.password && styles.inputError]}
            placeholder="Password"
            placeholderTextColor={Colors.placeholder}
            secureTextEntry
            autoCapitalize="none"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              clearErrors();
            }}
            editable={!loading}
          />

          {isLogin && (
            <TouchableOpacity
              style={styles.forgotPasswordButton}
              onPress={() => navigation.navigate('ForgotPassword' as never)}
              disabled={loading}
            >
              <Text style={styles.forgotPasswordText}>Forgot your password?</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleAuth}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Please Wait...' : (isLogin ? 'Sign In' : 'Create Account')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => {
              setIsLogin(!isLogin);
              clearErrors();
            }}
            disabled={loading}
          >
            <Text style={styles.switchText}>
              {isLogin
                ? "Don't have an account? Sign Up"
                : "Already have an account? Sign In"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center'
  },
  content: {
    paddingHorizontal: Spacing.large,
    paddingVertical: Spacing.xLarge
  },
  title: {
    fontSize: FontSizes.h1,
    fontWeight: 'bold' as 'bold',
    color: Colors.primary,
    marginBottom: Spacing.small,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: FontSizes.bodySecondary,
    color: Colors.textSecondary,
    marginBottom: Spacing.xLarge,
    textAlign: 'center'
  },
  input: {
    backgroundColor: Colors.card,
    borderRadius: Radii.small,
    padding: Spacing.medium,
    color: Colors.text,
    fontSize: FontSizes.body,
    marginBottom: Spacing.medium,
    borderWidth: 1,
    borderColor: Colors.border
  },
  inputError: {
    borderColor: Colors.destructive
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginBottom: Spacing.large
  },
  forgotPasswordText: {
    fontSize: FontSizes.bodySecondary,
    color: Colors.primary
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.medium,
    padding: Spacing.medium,
    alignItems: 'center',
    marginBottom: Spacing.medium
  },
  buttonDisabled: {
    opacity: 0.6
  },
  buttonText: {
    fontSize: FontSizes.button,
    fontWeight: 'bold' as 'bold',
    color: Colors.white
  },
  switchButton: {
    alignItems: 'center',
    padding: Spacing.small
  },
  switchText: {
    fontSize: FontSizes.bodySecondary,
    color: Colors.primary,
    fontWeight: '500' as '500'
  }
});

export default LoginScreen;