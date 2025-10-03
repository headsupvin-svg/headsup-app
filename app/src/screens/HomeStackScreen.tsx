import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigationContainer } from '@react-navigation/native';
import { View, Text } from 'react-native'; // ADD THESE IMPORTS
import CustomDrawerContent from '../components/CustomDrawerContent';
import HomeScreen from './HomeScreen';
import NotificationsScreen from './NotificationsScreen';
import ProfileScreen from './ProfileScreen';

const Drawer = createDrawerNavigator();

// Placeholder screens we need to create
const NotificationsScreenPlaceholder = () => <NotificationsScreen />;
const ProfileScreenPlaceholder = () => <ProfileScreen />;
const MyAlertsScreenPlaceholder = () => <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Text>My Alerts Screen</Text></View>;
const PaymentsScreenPlaceholder = () => <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Text>Payments Screen</Text></View>;

const HomeStackScreen = () => {
  return (
    <NavigationContainer>
      <Drawer.Navigator
        drawerContent={(props) => <CustomDrawerContent {...props} />}
        screenOptions={{
          // Hides the default navigation header so our custom header in HomeScreen.tsx is visible
          headerShown: false, 
          // Set the drawer width to 70% of the screen width
          drawerStyle: {
            width: '70%', 
          },
          drawerLabelStyle: {
              marginLeft: -20, // Move the labels left to align with our custom content
          }
        }}
      >
        {/* Core Navigation Screens (Must match the UI requests) */}
        <Drawer.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
        <Drawer.Screen name="My Alerts" component={MyAlertsScreenPlaceholder} options={{ title: 'My Alerts' }} />
        <Drawer.Screen name="Notifications" component={NotificationsScreenPlaceholder} options={{ title: 'Notifications' }} />
        <Drawer.Screen name="Payments" component={PaymentsScreenPlaceholder} options={{ title: 'Payments' }} />
      </Drawer.Navigator>
    </NavigationContainer>
  );
};

export default HomeStackScreen;