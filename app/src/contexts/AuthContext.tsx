// ===== FILE: app/src/contexts/AuthContext.tsx (Final Error Handling Fix) ===== 

import React, { createContext, useContext, useState, useEffect, FC } from 'react';
import { account, APPWRITE_PROJECT_ID } from '../appwrite'; 
import { Account, Models } from 'appwrite';
import { NativeAlert } from 'react-native'; 

// Define the User model type for type safety
interface AppwriteUser extends Models.User<Models.Preferences> {
    id: string; 
}

interface AuthContextType {
    user: AppwriteUser | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, name: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- Provider Component ---
export const AuthProvider: FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<AppwriteUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    const isAuthenticated = !!user;

    const checkUserSession = async () => {
        try {
            const currentUser: Models.User<Models.Preferences> = await account.get();
            
            const appUser: AppwriteUser = {
                ...currentUser,
                id: currentUser.$id,
            } as AppwriteUser;
            
            setUser(appUser);
        } catch (error) {
            console.log('No active session found.');
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        checkUserSession();
        const sessionInterval = setInterval(checkUserSession, 300000); 
        return () => clearInterval(sessionInterval);
    }, []);

    // --- 2. Login ---
    const login = async (email: string, password: string) => {
        setIsLoading(true);
        try {
            // CRITICAL: Ensure this is the correct function call: createEmailSession
            await account.createEmailSession(email, password); 
            await checkUserSession(); 
        } catch (error: any) {
            console.error('Login failed:', error);
            NativeAlert.alert('Login Failed', error.message || 'Invalid email or password.');
            throw error;
        } finally {
            setIsLoading(false); // Cleanly reset loading state
        }
    };

    // --- 3. Register ---
    const register = async (email: string, password: string, name: string) => {
        setIsLoading(true);
        try {
            await account.create(
                'unique()', 
                email,
                password,
                name
            );
            // Immediately log the user in after successful registration
            await login(email, password); 
        } catch (error: any) {
            console.error('Registration failed:', error);
            NativeAlert.alert('Registration Failed', error.message || 'User already exists or password is weak.');
            throw error;
        } finally {
            setIsLoading(false); // Cleanly reset loading state
        }
    };

    // --- 4. Logout ---
    const logout = async () => {
        setIsLoading(true);
        try {
            await account.deleteSession('current');
            setUser(null);
            NativeAlert.alert('Logged Out', 'You have been securely logged out.');
        } catch (error: any) {
            console.error('Logout failed:', error);
            NativeAlert.alert('Logout Error', error.message || 'Could not end session.');
        } finally {
            setIsLoading(false);
        }
    };

    const contextValue: AuthContextType = {
        user,
        isLoading,
        isAuthenticated,
        login,
        register,
        logout,
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

// --- Custom Hook ---
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};