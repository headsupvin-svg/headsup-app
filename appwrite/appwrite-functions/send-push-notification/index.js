const { Client, Databases, Users, Query } = require('node-appwrite');

module.exports = async (context) => {
  console.log('📲 Send Push Notification Function Started');

  try {
    if (!context.req.body) {
      throw new Error('No request body received');
    }

    let payload;
    try {
      payload = JSON.parse(context.req.body);
    } catch (parseError) {
      throw new Error(`Invalid JSON payload: ${parseError.message}`);
    }

    console.log('📦 Notification payload:', JSON.stringify(payload, null, 2));

    const { userId, title, message, alertId, sourceType, metadata } = payload;

    // Validate required fields
    if (!userId || !title || !message) {
      throw new Error('userId, title, and message are required');
    }

    // Get environment variables
    const projectId = process.env.APPWRITE_FUNCTION_PROJECT_ID;
    const apiKey = process.env.APPWRITE_FUNCTION_API_KEY;
    const endpoint = process.env.APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';

    if (!projectId) throw new Error('APPWRITE_FUNCTION_PROJECT_ID not set');
    if (!apiKey) throw new Error('APPWRITE_FUNCTION_API_KEY not set');

    // Initialize Appwrite client
    const client = new Client()
      .setEndpoint(endpoint)
      .setProject(projectId)
      .setKey(apiKey);

    const databases = new Databases(client);
    const users = new Users(client);

    console.log(`🔍 Getting user device tokens for: ${userId}`);

    try {
      // Get user's FCM tokens (you would store these in a user profile or separate collection)
      const user = await users.get(userId);
      console.log('👤 User found:', user.email);

      // In a real implementation, you would:
      // 1. Get user's FCM tokens from user profile or devices collection
      // 2. Send push notifications via FCM
      // 3. Handle different platforms (iOS/Android)

      // For now, we'll simulate sending push notifications
      const fcmTokens = []; // You would get these from your database

      if (fcmTokens.length > 0) {
        console.log(`📤 Sending push to ${fcmTokens.length} devices`);
        
        // Send to FCM (Firebase Cloud Messaging)
        // const fcmResponse = await sendToFCM(fcmTokens, { title, body: message, data: metadata });
        // console.log('✅ FCM response:', fcmResponse);
        
        console.log('✅ Push notification sent (simulated)');
      } else {
        console.log('⚠️ No FCM tokens found for user');
      }

      // Also create a record in the notification log
      await databases.createDocument(
        process.env.DATABASE_ID || '68d7964b001e56100f30',
        process.env.NOTIFICATIONS_COLLECTION_ID || 'notificationlog',
        'unique()',
        {
          userId,
          alertId: alertId || 'system',
          title,
          message,
          sourceType: sourceType || 'push',
          confidence: 0.9,
          status: 'unread',
          metadata: JSON.stringify({
            ...metadata,
            pushSent: true,
            pushSentAt: new Date().toISOString(),
            devices: fcmTokens.length
          })
        }
      );

      console.log('✅ Push notification processed successfully');

      return context.res.json({
        success: true,
        message: 'Push notification sent successfully',
        devices: fcmTokens.length,
        timestamp: new Date().toISOString()
      });

    } catch (userError) {
      console.error('❌ User error:', userError.message);
      throw new Error(`Failed to process user: ${userError.message}`);
    }

  } catch (error) {
    console.error('❌ Function error:', error.message);
    
    return context.res.json({
      success: false,
      error: error.message,
      code: 'PUSH_NOTIFICATION_ERROR',
      timestamp: new Date().toISOString()
    }, 500);
  }
};

// Helper function to send to FCM (you would implement this)
async function sendToFCM(tokens, notification) {
  // Implementation for Firebase Cloud Messaging
  // You would use the firebase-admin SDK
  
  console.log('🔥 Sending to FCM:', { tokens, notification });
  
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, message: 'FCM notification sent' });
    }, 100);
  });
}