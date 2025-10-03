// ===== FILE: app/App.tsx (Updated to fix Provider Errors) =====

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

// --- Contexts ---
// CRITICAL: Ensure correct import paths
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { AlertProvider } from './src/contexts/AlertContext';
// Assuming UserContext also exists and provides the user object required by AlertContext
import { UserProvider, useUser } from './src/contexts/UserContext'; 

// --- Screens ---
import HomeScreen from './src/screens/HomeScreen';
import AlertsScreen from './src/screens/AlertsScreen';
import NotificationsScreen from './src/screens/NotificationsScreen'; // Assuming this exists
import PaymentScreen from './src/screens/PaymentScreen'; // Renamed from Upgrade
import SettingsScreen from './src/screens/SettingsScreen';
import ProfileScreen from './src/screens/ProfileScreen'; // Assuming this exists
import CreateAlertScreen from './src/screens/CreateAlertScreen';
import AlertDetailScreen from './src/screens/AlertDetailScreen';
import LoginScreen from './src/screens/LoginScreen'; // Assuming a Login/Auth screen
import CustomDrawerContent from './src/components/CustomDrawerContent';

// --- Types ---
export type RootStackParamList = {
    HomeDrawer: undefined;
    Login: undefined;
    CreateAlert: undefined;
    AlertDetail: { alertId: string };
    // Add all screens to this list
    AlertsScreen: undefined;
    NotificationsScreen: undefined;
    PaymentScreen: undefined;
    SettingsScreen: undefined;
    ProfileScreen: undefined;
};

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator<RootStackParamList>();

// --- 1. Primary Drawer Navigator (Used when logged in) ---
const MainDrawerNavigator: React.FC = () => {
    return (
        <Drawer.Navigator 
            initialRouteName="Home"
            // CRITICAL FIX: The custom drawer component uses useAuth, so it must be 
            // mounted under the AuthProvider (which it is, via the App component)
            drawerContent={(props) => <CustomDrawerContent {...props} />} 
            screenOptions={{
                headerShown: false, // We rely on custom headers/stack headers
            }}
        >
            <Drawer.Screen name="Home" component={HomeScreen} />
            <Drawer.Screen name="My Alerts" component={AlertsScreen} />
            <Drawer.Screen name="Notifications" component={NotificationsScreen} />
            <Drawer.Screen name="Upgrade" component={PaymentScreen} />
            <Drawer.Screen name="Settings" component={SettingsScreen} />
            <Drawer.Screen name="Profile" component={ProfileScreen} />
        </Drawer.Navigator>
    );
};

// --- 2. Main Application Switch (Handles Auth State) ---
const AppContent: React.FC = () => {
    // CRITICAL FIX: The app structure relies on user/loading state from useAuth
    const { isAuthenticated, isLoading } = useAuth();
    
    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        );
    }
    
    // CRITICAL FIX: Wrap alert-related navigation in AlertProvider.
    // The AlertProvider requires the user object from the UserProvider, 
    // so we wrap AlertProvider inside the authenticated state tree.
    const AuthenticatedStack = () => (
        <UserProvider>
            <AlertProvider>
                <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="HomeDrawer">
                    <Stack.Screen name="HomeDrawer" component={MainDrawerNavigator} />
                    {/* Add screens that need to bypass the drawer but are authenticated */}
                    <Stack.Screen name="CreateAlert" component={CreateAlertScreen} />
                    <Stack.Screen name="AlertDetail" component={AlertDetailScreen} />
                    {/* Other screens that were in the drawer but might be navigated to directly */}
                    <Stack.Screen name="PaymentScreen" component={PaymentScreen} />
                    <Stack.Screen name="SettingsScreen" component={SettingsScreen} />
                </Stack.Navigator>
            </AlertProvider>
        </UserProvider>
    );


    return (
        <NavigationContainer>
            {isAuthenticated ? (
                <AuthenticatedStack />
            ) : (
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="Login" component={LoginScreen} />
                    {/* Optionally add a registration screen here */}
                </Stack.Navigator>
            )}
        </NavigationContainer>
    );
};

// --- 3. Root Component with Contexts ---
const App: React.FC = () => {
    return (
        <SafeAreaProvider>
            {/* CRITICAL FIX: AuthProvider MUST be the outermost context layer */}
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default App;