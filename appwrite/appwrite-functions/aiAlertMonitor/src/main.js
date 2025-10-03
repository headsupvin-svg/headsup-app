const { Client, Databases } = require('node-appwrite');

module.exports = async (context) => {
  console.log('🚀 AI Alert Monitor Function Started');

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

    console.log('📦 Payload received:', JSON.stringify(payload, null, 2));

    const { query_raw, user_id, alert_id } = payload;

    // Validate required fields
    if (!query_raw) throw new Error('query_raw is required');
    if (!user_id) throw new Error('user_id is required');
    if (!alert_id) throw new Error('alert_id is required');

    console.log(`🔍 Processing alert: ${alert_id} for user: ${user_id}`);

    // Get environment variables
    const projectId = process.env.APPWRITE_FUNCTION_PROJECT_ID;
    const apiKey = process.env.APPWRITE_FUNCTION_API_KEY;
    const endpoint = process.env.APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
    const databaseId = process.env.DATABASE_ID || '68d7964b001e56100f30';
    const alertsCollectionId = process.env.ALERTS_COLLECTION_ID || 'alerts';
    const notificationsCollectionId = process.env.NOTIFICATIONS_COLLECTION_ID || 'notificationlog';

    if (!projectId) throw new Error('APPWRITE_FUNCTION_PROJECT_ID not set');
    if (!apiKey) throw new Error('APPWRITE_FUNCTION_API_KEY not set');

    console.log('🔧 Environment check passed');

    // Initialize Appwrite client
    const client = new Client()
      .setEndpoint(endpoint)
      .setProject(projectId)
      .setKey(apiKey);
    
    const databases = new Databases(client);

    // Create processing notification
    await databases.createDocument(
      databaseId,
      notificationsCollectionId,
      'unique()',
      {
        userId: user_id,
        alertId: alert_id,
        title: 'Processing Your Alert',
        message: `We're analyzing "${query_raw}" to set up optimal monitoring.`,
        sourceType: 'system',
        confidence: 0.8,
        status: 'unread',
        metadata: JSON.stringify({
          type: 'alert_processing',
          alertQuery: query_raw,
          processingStarted: new Date().toISOString(),
          version: '2.0'
        })
      }
    );

    console.log('🤖 Starting enhanced classification...');

    // Use enhanced classification
    const classification = getEnhancedClassification(query_raw);

    console.log('✅ Classification complete:', JSON.stringify(classification, null, 2));

    // Prepare metadata
    const metadata = {
      aiProcessing: false,
      aiCompleted: true,
      classifiedAt: new Date().toISOString(),
      confidence: classification.confidence_score || 0.85,
      version: '2.0',
      searchQueries: classification.search_queries || [query_raw],
      monitoringStrategy: classification.monitoring_strategy || 'general monitoring',
      keyIndicators: classification.key_indicators || [],
      geminiProcessed: false,
      classificationMethod: 'enhanced_rules',
      processedAt: new Date().toISOString()
    };

    console.log('💾 Updating database with classification...');

    // Update the alert in database
    const updateResult = await databases.updateDocument(
      databaseId,
      alertsCollectionId,
      alert_id,
      {
        intent: classification.intent,
        entity: classification.entity,
        metadata: JSON.stringify(metadata),
        status: 'Active',
        lastRunAt: new Date().toISOString(),
        processed: true
      }
    );

    console.log('✅ Database update successful');

    // Create success notification
    await databases.createDocument(
      databaseId,
      notificationsCollectionId,
      'unique()',
      {
        userId: user_id,
        alertId: alert_id,
        title: `Alert Ready: ${classification.entity}`,
        message: `We're now monitoring "${query_raw}" for ${classification.intent} updates. We'll notify you of any matches.`,
        sourceType: 'system',
        confidence: classification.confidence_score || 0.85,
        status: 'unread',
        metadata: JSON.stringify({
          type: 'alert_ready',
          alertQuery: query_raw,
          monitoringStarted: new Date().toISOString(),
          alertIntent: classification.intent,
          alertEntity: classification.entity,
          confidence: classification.confidence_score,
          searchQueries: classification.search_queries
        })
      }
    );

    console.log('📢 Success notification created');

    console.log('🎉 Alert processed and ready for monitoring');

    return context.res.json({
      success: true,
      message: 'Alert processed successfully with enhanced classification',
      classification: classification,
      alertId: alert_id,
      monitoringReady: true,
      usedGemini: false,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Function error:', error.message);
    console.error('Stack trace:', error.stack);
    
    // Create error notification if we have the user_id and alert_id
    try {
      if (context.req.body) {
        const payload = JSON.parse(context.req.body);
        const { user_id, alert_id, query_raw } = payload;
        
        if (user_id && alert_id) {
          const client = new Client()
            .setEndpoint(process.env.APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1')
            .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
            .setKey(process.env.APPWRITE_FUNCTION_API_KEY);
          
          const databases = new Databases(client);
          
          await databases.createDocument(
            process.env.DATABASE_ID || '68d7964b001e56100f30',
            process.env.NOTIFICATIONS_COLLECTION_ID || 'notificationlog',
            'unique()',
            {
              userId: user_id,
              alertId: alert_id,
              title: 'Alert Processing Failed',
              message: `We encountered an issue while processing "${query_raw}". Please try again.`,
              sourceType: 'system',
              confidence: 0.5,
              status: 'unread',
              metadata: JSON.stringify({
                type: 'alert_error',
                alertQuery: query_raw,
                error: error.message,
                failedAt: new Date().toISOString()
              })
            }
          );
        }
      }
    } catch (notificationError) {
      console.error('Failed to create error notification:', notificationError);
    }
    
    return context.res.json({
      success: false,
      error: error.message,
      code: 'PROCESSING_ERROR',
      timestamp: new Date().toISOString()
    }, 500);
  }
};


// Enhanced classification function (keep your existing logic)
function getEnhancedClassification(query) {
  const queryLower = query.toLowerCase();
  console.log('🔧 Using enhanced classification for:', query);
  
  // Exam/Results detection
  if (queryLower.includes('exam') || queryLower.includes('result') || 
      queryLower.includes('admit card') || queryLower.includes('notification') ||
      queryLower.includes('recruitment') || queryLower.includes('answer key') ||
      queryLower.includes('merit list') || queryLower.includes('cut off')) {
    
    const examName = extractExamName(query);
    return {
      intent: 'exam_results',
      entity: examName,
      search_queries: generateExamQueries(examName),
      monitoring_strategy: 'Monitor educational websites, government portals, and news for exam notifications and results',
      confidence_score: 0.88,
      key_indicators: ['result declared', 'notification released', 'exam update', 'merit list', 'admit card released', 'answer key released']
    };
  }
  
  // Stock/Finance detection
  if (queryLower.includes('stock') || queryLower.includes('$') || 
      queryLower.includes('share') || queryLower.includes('price') ||
      queryLower.includes('nifty') || queryLower.includes('sensex') ||
      queryLower.includes('trading') || queryLower.includes('market')) {
    
    const stockName = extractStockName(query);
    return {
      intent: 'stock_price',
      entity: stockName,
      search_queries: generateStockQueries(stockName),
      monitoring_strategy: 'Monitor stock prices, financial news, and market updates across financial platforms',
      confidence_score: 0.92,
      key_indicators: ['stock price', 'market update', 'earning report', 'dividend', 'stock split', 'price target']
    };
  }
  
  // Job detection
  if (queryLower.includes('job') || queryLower.includes('hire') || 
      queryLower.includes('career') || queryLower.includes('vacancy') ||
      queryLower.includes('recruitment') || queryLower.includes('opening') ||
      queryLower.includes('employment') || queryLower.includes('position')) {
    
    const location = extractJobLocation(query);
    const role = extractJobRole(query);
    return {
      intent: 'job_postings',
      entity: role && location ? `${role} in ${location}` : (location ? `Jobs in ${location}` : 'Job Opportunities'),
      search_queries: generateJobQueries(query, location, role),
      monitoring_strategy: 'Monitor job portals, company career pages, LinkedIn, and recruitment news',
      confidence_score: 0.85,
      key_indicators: ['job opening', 'hiring', 'vacancy', 'career opportunity', 'recruitment notification', 'apply now']
    };
  }
  
  // Default general monitoring
  return {
    intent: 'general_monitoring',
    entity: extractMainEntity(query) || 'Various Topics',
    search_queries: [query, ...generateGeneralQueries(query)],
    monitoring_strategy: 'General internet monitoring across multiple sources including news, blogs, and official websites',
    confidence_score: 0.75,
    key_indicators: ['relevant information', 'update', 'news', 'announcement', 'latest development']
  };
}

// Helper functions (keep your existing ones)
function generateExamQueries(examName) {
  const currentYear = new Date().getFullYear();
  return [
    `${examName} results ${currentYear}`,
    `${examName} notification`,
    `${examName} exam latest news`,
    `${examName} result date`,
    `${examName} admit card`
  ].slice(0, 5);
}

function generateStockQueries(stockName) {
  return [
    `${stockName} stock price`,
    `${stockName} share price`,
    `${stockName} stock news`,
    `${stockName} earnings report`
  ].slice(0, 4);
}

function generateJobQueries(query, location, role) {
  const base = [query, 'new job openings', 'latest job vacancies'];
  const specific = [];
  if (role) specific.push(`${role} jobs`);
  if (location) specific.push(`jobs in ${location}`);
  return [...base, ...specific].slice(0, 5);
}

function generateGeneralQueries(query) {
  return [
    `latest ${query}`,
    `news about ${query}`,
    `${query} update`,
    `recent ${query}`
  ];
}

function extractExamName(query) {
  const match = query.match(/([A-Z]+\s+[A-Z]+)\s+exam/i) || 
                query.match(/([A-Z][a-z]+\s+[A-Z][a-z]+)\s+exam/i);
  return match ? match[1] : 'Exam';
}

function extractStockName(query) {
  const match = query.match(/\$?([A-Z]{1,5})/);
  return match ? match[1] : 'Stock';
}

function extractJobLocation(query) {
  const match = query.match(/in\s+([A-Z][a-zA-Z\s]+?)(?:\s|$|\.)/i);
  return match ? match[1].trim() : null;
}

function extractJobRole(query) {
  const match = query.match(/(senior|junior|developer|engineer|manager|analyst)\s+[a-zA-Z]+/i);
  return match ? match[0] : null;
}

function extractMainEntity(query) {
  const cleaned = query.replace(/(alert me|notify me|tell me|when|if|about|regarding)/gi, '').trim();
  const words = cleaned.split(' ');
  return words.slice(0, 3).join(' ') || 'Various';
}