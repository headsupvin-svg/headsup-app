// ===== FILE: app/src/contexts/AlertContext.tsx (Updated) ===== 

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import AlertService, { Alert } from '../services/alertService';
import NotificationService, { Notification } from '../services/notificationService';
import { useAuth } from './AuthContext'; // Assuming you have an AuthContext

interface AlertContextType {
    alerts: Alert[];
    notifications: Notification[];
    isLoading: boolean;
    error: string | null;
    fetchAlertsAndNotifications: () => Promise<void>;
    createAlert: (alertData: Omit<Alert, '$id' | 'createdAt' | 'status' | 'lastRun' | 'nextRun'>) => Promise<Alert>;
    updateAlertStatus: (alertId: string, status: Alert['status']) => Promise<void>;
    markNotificationAsRead: (notificationId: string) => Promise<void>;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchAlertsAndNotifications = useCallback(async () => {
        if (!user?.$id) return;

        setIsLoading(true);
        setError(null);
        try {
            const [fetchedAlerts, fetchedNotifications] = await Promise.all([
                AlertService.getAlertsByUserId(user.$id),
                NotificationService.getNotificationsByUserId(user.$id),
            ]);
            setAlerts(fetchedAlerts);
            setNotifications(fetchedNotifications);
        } catch (err: any) {
            console.error('Error fetching data:', err);
            setError('Failed to load alerts or notifications.');
        } finally {
            setIsLoading(false);
        }
    }, [user?.$id]);

    useEffect(() => {
        fetchAlertsAndNotifications();
        // Set up a basic polling/refresh mechanism (e.g., every 60 seconds)
        const intervalId = setInterval(fetchAlertsAndNotifications, 60000); 
        return () => clearInterval(intervalId);
    }, [fetchAlertsAndNotifications]);

    const createAlert = async (alertData: Omit<Alert, '$id' | 'createdAt' | 'status' | 'lastRun' | 'nextRun'>): Promise<Alert> => {
        if (!user?.$id) throw new Error('User not authenticated.');
        
        // Use the refactored service method which handles initial creation and function trigger
        const newAlert = await AlertService.createAlert(alertData, user.$id);
        
        // Optimistically update the local state with the new alert (status: 'Processing')
        setAlerts(prev => [newAlert, ...prev]);
        return newAlert;
    };
    
    const updateAlertStatus = async (alertId: string, status: Alert['status']): Promise<void> => {
        try {
            await AlertService.updateAlert(alertId, { status });
            // Update local state
            setAlerts(prev => prev.map(a => a.$id === alertId ? { ...a, status } : a));
        } catch (err) {
            console.error('Failed to update alert status:', err);
            throw err;
        }
    };

    const markNotificationAsRead = async (notificationId: string): Promise<void> => {
        try {
            const updatedNotification = await NotificationService.markAsRead(notificationId);
            setNotifications(prev => prev.map(n => n.$id === notificationId ? updatedNotification : n));
        } catch (err) {
            console.error('Failed to mark notification as read:', err);
            throw err;
        }
    };


    const contextValue: AlertContextType = {
        alerts,
        notifications,
        isLoading,
        error,
        fetchAlertsAndNotifications,
        createAlert,
        updateAlertStatus,
        markNotificationAsRead,
    };

    return (
        <AlertContext.Provider value={contextValue}>
            {children}
        </AlertContext.Provider>
    );
};

export const useAlerts = () => {
    const context = useContext(AlertContext);
    if (context === undefined) {
        throw new Error('useAlerts must be used within an AlertProvider');
    }
    return context;
};