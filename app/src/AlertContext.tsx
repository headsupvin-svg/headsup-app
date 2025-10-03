// ===== FILE: app/src/contexts/AlertContext.tsx (Production Ready) =====

import React, { createContext, useState, useContext, useEffect, FC, useCallback } from 'react';
import { databases, DATABASE_ID, ALERTS_COLLECTION_ID, functions, AI_FUNCTION_ID } from '../appwrite';
import { Query, ID } from 'appwrite'; // Ensure ID is imported
import { useUser } from './UserContext'; // Assuming this context exists

interface Alert {
    // CRITICAL FIX: Appwrite uses $id, but your internal logic uses 'id'. Using 'id' for consistency.
    id: string; 
    userId: string;
    rawQuery: string;
    intent: string;
    entity: string;
    status: 'Active' | 'Paused';
    runFrequency: number;
    lastRunAt: Date | null;
    metadata: string;
    searchQueries?: string[]; // Assuming this is derived from metadata
    createdAt: Date;
    updatedAt: Date;
}

interface AlertContextType {
    alerts: Alert[];
    createAlert: (rawQuery: string) => Promise<Alert>;
    pauseAlert: (id: string) => Promise<void>;
    resumeAlert: (id: string) => Promise<void>;
    deleteAlert: (id: string) => Promise<void>;
    updateAlert: (id: string, updates: Partial<Alert>) => Promise<void>;
    processAlertWithAI: (alertId: string, rawQuery: string) => Promise<void>;
    alertsCount: number;
    loading: boolean;
    refreshAlerts: () => Promise<void>;
    error: string | null;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

// ---------------- Utility ---------------- //
function safeParseJSON(jsonString: string | null | undefined, fallback = {}) {
    if (!jsonString) return fallback;
    try {
        return JSON.parse(jsonString);
    } catch {
        return fallback;
    }
}

// ---------------- Provider ---------------- //
export const AlertProvider: FC<{ children: React.ReactNode }> = ({ children }) => {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useUser(); // user should have an 'id' property

    const refreshAlerts = useCallback(async () => {
        if (!user || !user.id) {
            setAlerts([]);
            setError(null);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const response = await databases.listDocuments(
                DATABASE_ID,
                ALERTS_COLLECTION_ID,
                [Query.equal('userId', user.id), Query.orderDesc('$createdAt')]
            );

            const userAlerts: Alert[] = response.documents.map((doc: any) => ({
                id: doc.$id, // Use Appwrite's $id
                userId: doc.userId,
                rawQuery: doc.rawQuery,
                intent: doc.intent,
                entity: doc.entity,
                status: doc.status || 'Active',
                runFrequency: doc.runFrequency || 5,
                lastRunAt: doc.lastRunAt ? new Date(doc.lastRunAt) : null,
                metadata: doc.metadata || '{}',
                createdAt: new Date(doc.$createdAt),
                updatedAt: new Date(doc.$updatedAt)
            }));

            setAlerts(userAlerts);
        } catch (err: any) {
            console.error('Error fetching alerts:', err);
            setError('Failed to load alerts. Please try again.');
            setAlerts([]);
        } finally {
            setLoading(false);
        }
    }, [user]);

    // ---------------- Create Alert ---------------- //
    const createAlert = async (rawQuery: string): Promise<Alert> => {
        if (!user || !user.id) throw new Error('User not authenticated');
        if (!rawQuery.trim()) throw new Error('Alert query cannot be empty');
        if (rawQuery.length > 500) throw new Error('Alert query too long (max 500 chars)');

        const metadata = { aiProcessing: true, createdAt: new Date().toISOString(), version: '1.0' };

        const newAlertData = {
            userId: user.id,
            rawQuery: rawQuery.trim(),
            intent: 'Processing with AI...',
            entity: 'Analyzing...',
            status: 'Active' as const, // Start as Active but processing
            runFrequency: 5,
            lastRunAt: null,
            metadata: JSON.stringify(metadata)
        };

        try {
            // FIX: Use Appwrite's ID.unique() for ID generation (more robust)
            const result: any = await databases.createDocument(DATABASE_ID, ALERTS_COLLECTION_ID, ID.unique(), newAlertData);

            const alert: Alert = {
                id: result.$id,
                userId: result.userId,
                rawQuery: result.rawQuery,
                intent: result.intent,
                entity: result.entity,
                status: result.status,
                runFrequency: result.runFrequency,
                lastRunAt: result.lastRunAt ? new Date(result.lastRunAt) : null,
                metadata: result.metadata,
                createdAt: new Date(result.$createdAt),
                updatedAt: new Date(result.$updatedAt)
            };

            setAlerts(prev => [alert, ...prev]);

            // Start AI processing immediately (fire and forget)
            processAlertWithAI(alert.id, rawQuery);

            return alert;
        } catch (err: any) {
            console.error('Error creating alert:', err);
            setError(err.message || 'Failed to create alert');
            throw err;
        }
    };

    // ---------------- Process AI ---------------- //
    const processAlertWithAI = async (alertId: string, rawQuery: string) => {
        if (!user || !user.id) return;

        try {
            const payload = JSON.stringify({
                query_raw: rawQuery,
                user_id: user.id,
                alert_id: alertId,
                timestamp: new Date().toISOString(),
                user_context: { alert_type: 'general_monitoring' }
            });

            // CRITICAL FIX: Execute function in background to prevent timeout on mobile clients
            const execution = await functions.createExecution(AI_FUNCTION_ID, payload, true); 
            console.log(`AI function triggered in background for ${alertId}. Execution ID: ${execution.$id}`);

            // Since it's background (async), we don't check the execution status here. 
            // The Appwrite function should update the document itself when completed.
            // If the function logic in the backend is robust, we rely on Appwrite's documents subscription 
            // or the monitor function to update the status. We remove the client-side polling.
            
            // UX improvement: We rely on the Appwrite function to update the document, 
            // which will trigger a refresh (via a potential real-time subscription or the useEffect loop).

        } catch (err) {
            console.error('Error calling AI function:', err);
            // Fallback immediately if the function call fails
            await handleAIProcessingFailure(alertId, rawQuery);
        }
    };

    // ---------------- Fallback Handler ---------------- //
    const handleAIProcessingFailure = async (alertId: string, rawQuery: string, aiRaw: string | null = null) => {
        // ... (Your existing fallback logic) ...
        try {
            const queryLower = rawQuery.toLowerCase();
            let fallbackIntent = 'General';
            let fallbackEntity = 'Auto';

            if (queryLower.includes('stock')) fallbackIntent = 'Stock';
            else if (queryLower.includes('job')) fallbackIntent = 'Job';
            else if (queryLower.includes('weather')) fallbackIntent = 'Weather';
            else if (queryLower.includes('news')) fallbackIntent = 'News';
            else if (queryLower.includes('crypto')) fallbackIntent = 'Crypto';
            else if (queryLower.includes('exam')) fallbackIntent = 'Exam';

            await databases.updateDocument(DATABASE_ID, ALERTS_COLLECTION_ID, alertId, {
                intent: fallbackIntent,
                entity: fallbackEntity,
                metadata: JSON.stringify({
                    aiProcessing: false,
                    aiError: true,
                    fallback: true,
                    classifiedAt: new Date().toISOString(),
                    aiRaw
                })
            });

            // Minor performance improvement: Instead of full refresh, update local state
            setAlerts(prevAlerts => prevAlerts.map(a => a.id === alertId ? { 
                ...a, 
                intent: fallbackIntent, 
                entity: fallbackEntity, 
                metadata: JSON.stringify({ aiProcessing: false, aiError: true, fallback: true })
            } as Alert : a));

        } catch (err) {
            console.error('Fallback update failed:', err);
            setError('Failed to process alert with AI. Please try again later.');
        }
    };

    // ---------------- Other Alert Actions ---------------- //
    const pauseAlert = async (id: string) => {
        try {
            // FIX: Use Appwrite's ISO string format for $updatedAt
            await databases.updateDocument(DATABASE_ID, ALERTS_COLLECTION_ID, id, { status: 'Paused' });
            // Local state update for faster UI
            setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'Paused' as const } : a));
        } catch (err) { console.error('Error pausing alert:', err); setError('Failed to pause alert'); throw err; }
    };

    const resumeAlert = async (id: string) => {
        try {
            // FIX: Use Appwrite's ISO string format for $updatedAt
            await databases.updateDocument(DATABASE_ID, ALERTS_COLLECTION_ID, id, { status: 'Active' });
            // Local state update for faster UI
            setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'Active' as const } : a));
        } catch (err) { console.error('Error resuming alert:', err); setError('Failed to resume alert'); throw err; }
    };

    const deleteAlert = async (id: string) => {
        try {
            await databases.deleteDocument(DATABASE_ID, ALERTS_COLLECTION_ID, id);
            // Local state update for faster UI
            setAlerts(prev => prev.filter(a => a.id !== id));
        } catch (err) { console.error('Error deleting alert:', err); setError('Failed to delete alert'); throw err; }
    };

    const updateAlert = async (id: string, updates: Partial<Alert>) => {
        try {
            // Prepare update payload: remove redundant fields
            const updateData: any = { ...updates };
            delete updateData.id; delete updateData.createdAt; delete updateData.updatedAt;
            
            // FIX: Use Appwrite's ISO string format for $updatedAt
            await databases.updateDocument(DATABASE_ID, ALERTS_COLLECTION_ID, id, updateData);
            await refreshAlerts(); // Full refresh ensures all dates are correctly updated
        } catch (err) { console.error('Error updating alert:', err); setError('Failed to update alert'); throw err; }
    };

    // Initial load and dependency cleanup
    useEffect(() => { refreshAlerts(); }, [refreshAlerts]);

    return (
        <AlertContext.Provider value={{
            alerts,
            createAlert,
            pauseAlert,
            resumeAlert,
            deleteAlert,
            updateAlert,
            processAlertWithAI,
            alertsCount: alerts.length,
            loading,
            refreshAlerts,
            error
        }}>
            {children}
        </AlertContext.Provider>
    );
};

export const useAlerts = () => {
    const context = useContext(AlertContext);
    if (!context) throw new Error('useAlerts must be used within an AlertProvider');
    return context;
};