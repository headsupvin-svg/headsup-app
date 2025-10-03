import React, { FC } from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer'; 
import { createStackNavigator } from '@react-navigation/stack';
import { View, Text } from 'react-native'; // ADD MISSING IMPORTS
import HomeScreen from './HomeScreen';
import NotificationsScreen from './NotificationsScreen';
import ProfileScreen from './ProfileScreen';
import CreateAlertScreen from './CreateAlertScreen'; 
import MyAlertsScreen from './MyAlertsScreen';
import PaymentsScreenPlaceholder from './PaymentsScreenPlaceholder';
import TrendingScreenPlaceholder from './TrendingScreenPlaceholder';
import CustomDrawerContent from '../components/CustomDrawerContent'; 
import { Colors } from '../theme';

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

// Stack for Home section
const HomeStack: FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="HomeMain" component={HomeScreen} />
    <Stack.Screen name="CreateAlert" component={CreateAlertScreen} />
  </Stack.Navigator>
);

// Stack for My Alerts section
const MyAlertsStack: FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MyAlertsMain" component={MyAlertsScreen} />
  </Stack.Navigator>
);

// Stack for Notifications
const NotificationsStack: FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="NotificationsMain" component={NotificationsScreen} />
  </Stack.Navigator>
);

// Stack for Profile
const ProfileStack: FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ProfileMain" component={ProfileScreen} />
  </Stack.Navigator>
);

const HomeFlow: FC = () => {
  return (
    <Drawer.Navigator 
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{ 
        headerShown: false,
        drawerStyle: {
            width: '70%',
            backgroundColor: Colors.background, 
        } 
      }}
    >
      <Drawer.Screen name="Home" component={HomeStack} />
      <Drawer.Screen name="My Alerts" component={MyAlertsStack} />
      <Drawer.Screen name="Notifications" component={NotificationsStack} />
      <Drawer.Screen name="Trending" component={TrendingScreenPlaceholder} />
      <Drawer.Screen name="Payments" component={PaymentsScreenPlaceholder} />
      <Drawer.Screen name="Profile" component={ProfileStack} />
    </Drawer.Navigator>
  );
};

export default HomeFlow;