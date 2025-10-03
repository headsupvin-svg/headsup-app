import React, { createContext, useState, useContext, useEffect, FC } from 'react';
import { account, databases } from '../appwrite';
import { Query } from 'appwrite';
import { Alert } from 'react-native';
import { DATABASE_ID, USERS_COLLECTION_ID } from '../appwrite';

interface User {
  id: string;
  userId: string;
  email: string;
  name: string;
  status: 'Free' | 'Pro';
  stripeCustomerId?: string;
  subscriptionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface UserContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  upgradeToPro: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const findUserByAuthId = async (authUserId: string): Promise<User | null> => {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        USERS_COLLECTION_ID,
        [Query.equal('userId', authUserId)]
      );

      if (response.documents.length > 0) {
        const userDoc = response.documents[0];
        return {
          id: userDoc.$id,
          userId: userDoc.userId,
          email: userDoc.email,
          name: userDoc.name,
          status: userDoc.status,
          stripeCustomerId: userDoc.stripeCustomerId,
          subscriptionId: userDoc.subscriptionId,
          createdAt: new Date(userDoc.$createdAt),
          updatedAt: new Date(userDoc.$updatedAt)
        };
      }
      return null;
    } catch (error) {
      console.error('Error finding user:', error);
      return null;
    }
  };

  const createUserProfile = async (authUserId: string, email: string, name: string): Promise<User> => {
    try {
      const userDoc = await databases.createDocument(
        DATABASE_ID,
        USERS_COLLECTION_ID,
        'unique()',
        {
          userId: authUserId,
          email: email,
          name: name,
          status: 'Free',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      );

      return {
        id: userDoc.$id,
        userId: userDoc.userId,
        email: userDoc.email,
        name: userDoc.name,
        status: userDoc.status,
        stripeCustomerId: userDoc.stripeCustomerId,
        subscriptionId: userDoc.subscriptionId,
        createdAt: new Date(userDoc.$createdAt),
        updatedAt: new Date(userDoc.$updatedAt)
      };
    } catch (error: any) {
      console.error('Error creating user profile:', error);
      throw new Error(`Failed to create user profile: ${error.message}`);
    }
  };

  const checkSession = async () => {
    try {
      const currentUser = await account.get();
      
      let userProfile = await findUserByAuthId(currentUser.$id);
      
      if (!userProfile) {
        userProfile = await createUserProfile(
          currentUser.$id,
          currentUser.email,
          currentUser.name || currentUser.email.split('@')[0]
        );
      }

      setUser(userProfile);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      await account.createEmailPasswordSession(email, password);
      await checkSession();
    } catch (error: any) {
      const message = error.message || 'Invalid credentials. Please check your email and password.';
      Alert.alert('Login Failed', message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    try {
      setLoading(true);
      
      await account.create('unique()', email, password, name);
      await account.createEmailPasswordSession(email, password);
      await checkSession();
      
    } catch (error: any) {
      let message = error.message || 'Could not create account. Please try again.';
      
      if (message.includes('already')) {
        message = 'An account with this email already exists. Please try logging in.';
      } else if (message.includes('password')) {
        message = 'Password does not meet requirements. Please use a stronger password.';
      } else if (message.includes('email')) {
        message = 'Please enter a valid email address.';
      }
      
      Alert.alert('Signup Failed', message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await account.deleteSession('current');
      setUser(null);
    } catch (error: any) {
      Alert.alert('Logout Error', 'Failed to logout. Please try again.');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const resetUrl = 'https://your-app-domain.com/reset-password';
      await account.createRecovery(email, resetUrl);
    } catch (error: any) {
      console.log('Password reset email sent if account exists');
    }
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!user) throw new Error('No user logged in');

    try {
      const updateData: any = { ...updates };
      delete updateData.id;
      delete updateData.userId;
      delete updateData.createdAt;
      
      updateData.updatedAt = new Date().toISOString();

      await databases.updateDocument(
        DATABASE_ID,
        USERS_COLLECTION_ID,
        user.id,
        updateData
      );
      
      await checkSession();
    } catch (error: any) {
      Alert.alert('Update Failed', error.message || 'Failed to update profile.');
      throw error;
    }
  };

  const upgradeToPro = async () => {
    if (!user) throw new Error('No user logged in');

    try {
      await databases.updateDocument(
        DATABASE_ID,
        USERS_COLLECTION_ID,
        user.id,
        {
          status: 'Pro',
          updatedAt: new Date().toISOString()
        }
      );
      
      await checkSession();
      Alert.alert('Success', 'Your account has been upgraded to Pro!');
    } catch (error: any) {
      Alert.alert('Upgrade Failed', error.message || 'Failed to upgrade account.');
      throw error;
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const contextValue: UserContextType = {
    user,
    loading,
    login,
    signup,
    logout,
    checkSession,
    resetPassword,
    updateProfile,
    upgradeToPro,
  };

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};