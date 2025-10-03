// ===== FILE: appwrite/appwrite-functions/monitor-alerts-real/index.js (Updated) ===== 

const sdk = require('node-appwrite');

module.exports = async ({ req, res, log, error }) => {
    const APPWRITE_PROJECT_ID = process.env.APPWRITE_PROJECT_ID;
    const APPWRITE_ENDPOINT = process.env.APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
    const APPWRITE_API_KEY = process.env.APPWRITE_API_KEY;
    const ALERTS_DATABASE_ID = process.env.ALERTS_DATABASE_ID;
    const ALERTS_COLLECTION_ID = process.env.ALERTS_COLLECTION_ID;
    const NOTIFICATIONS_COLLECTION_ID = process.env.NOTIFICATIONS_COLLECTION_ID;
    const USERS_DATABASE_ID = process.env.USERS_DATABASE_ID;
    const USERS_COLLECTION_ID = process.env.USERS_COLLECTION_ID;
    
    // Safety check for critical environment variables
    if (!APPWRITE_PROJECT_ID || !APPWRITE_API_KEY) {
        error("Missing required Appwrite configuration.");
        return res.json({ success: false, message: "Configuration error" }, 500);
    }

    const client = new sdk.Client();
    client
        .setEndpoint(APPWRITE_ENDPOINT)
        .setProject(APPWRITE_PROJECT_ID)
        .setKey(APPWRITE_API_KEY);

    const databases = new sdk.Databases(client);
    const usersService = new sdk.Users(client);

    try {
        log("Starting alert monitoring job...");
        const now = new Date();

        // 1. Fetch all currently 'Active' alerts
        const activeAlertsResult = await databases.listDocuments(
            ALERTS_DATABASE_ID,
            ALERTS_COLLECTION_ID,
            [
                sdk.Query.equal('status', 'Active'),
                sdk.Query.lessThan('nextRun', now.toISOString()),
                sdk.Query.limit(100) // Process in batches
            ]
        );
        
        log(`Found ${activeAlertsResult.documents.length} alerts to process.`);

        for (const alert of activeAlertsResult.documents) {
            try {
                // Determine the next run time based on the alert frequency
                let nextRun = new Date(now.getTime());
                const frequency = alert.frequency || 'Daily'; // Default to Daily
                
                switch (frequency) {
                    case 'Hourly':
                        nextRun.setHours(nextRun.getHours() + 1);
                        break;
                    case 'Daily':
                        nextRun.setDate(nextRun.getDate() + 1);
                        break;
                    case 'Weekly':
                        nextRun.setDate(nextRun.getDate() + 7);
                        break;
                    case 'Monthly':
                        nextRun.setMonth(nextRun.getMonth() + 1);
                        break;
                    default:
                        // Default to daily if frequency is unknown
                        nextRun.setDate(nextRun.getDate() + 1);
                        break;
                }

                log(`Processing alert ID: ${alert.$id} for user: ${alert.userId}`);
                
                // 2. Simulate the monitoring action (e.g., calling an external API or searching)
                // --- INTEGRATION POINT: This is where the actual data search/check happens ---
                const dataFound = Math.random() < 0.1; // 10% chance of finding a hit (simulated)

                if (dataFound) {
                    log(`HIT FOUND for alert ID: ${alert.$id}. Creating notification.`);

                    // Create the "Alert Triggered" notification
                    await databases.createDocument(
                        ALERTS_DATABASE_ID, // Use the same database for simplicity
                        NOTIFICATIONS_COLLECTION_ID,
                        sdk.ID.unique(),
                        {
                            userId: alert.userId,
                            type: 'Alert Triggered',
                            title: `Alert Triggered: ${alert.title}`,
                            message: `Your alert "${alert.title}" has found a relevant match. Check the details.`,
                            isRead: false,
                            alertId: alert.$id,
                            timestamp: new Date().toISOString()
                        }
                    );
                    
                    // You might want to update the alert's status to 'Triggered' or 'Completed' here
                    // depending on if it's a one-time alert or continuous.
                }

                // 3. Update the alert's nextRun time
                await databases.updateDocument(
                    ALERTS_DATABASE_ID,
                    ALERTS_COLLECTION_ID,
                    alert.$id,
                    {
                        nextRun: nextRun.toISOString(),
                        lastRun: now.toISOString()
                    }
                );
                
                // 4. (CRITICAL FIX) REMOVED: The logic to create the "Monitoring Confirmation" notification
                // This prevents flooding the user's notification inbox.

            } catch (innerError) {
                error(`Failed to process alert ${alert.$id}: ${innerError.message}`);
                // Continue to the next alert
            }
        }

        log("Alert monitoring job finished successfully.");
        return res.json({ success: true, count: activeAlertsResult.documents.length });

    } catch (e) {
        error(`Fatal error in monitoring function: ${e.message}`, e);
        return res.json({ success: false, message: "Internal server error" }, 500);
    }
};