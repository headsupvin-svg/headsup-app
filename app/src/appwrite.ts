// ===== FILE: app/src/appwrite.ts (Updated) ===== 

import { Client, Account, Databases, Functions } from 'appwrite';

// Environment variables should be configured here or loaded from a config file
export const APPWRITE_PROJECT_ID = '68d7869700103951f1ba';
export const APPWRITE_ENDPOINT = 'https://sfo.cloud.appwrite.io/v1'; 
// Example: 'https://cloud.appwrite.io/v1' 

// Database IDs
export const ALERTS_DATABASE_ID = 'alerts';

// Collection IDs
export const ALERTS_COLLECTION_ID = '65d7f96a0001e56180f30';
export const NOTIFICATIONS_COLLECTION_ID = 'notificationlog';
export const USER_PROFILES_COLLECTION_ID = 'users';

// Function IDs (Renamed for clarity)
export const ALERT_CLASSIFICATION_FUNCTION_ID = '68dd200d00160b19a8d7';

const client = new Client();

client
    .setEndpoint(APPWRITE_ENDPOINT)
    .setProject(APPWRITE_PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);
export const functions = new Functions(client);

export default client;