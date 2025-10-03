const { GoogleGenerativeAI } = require("@google/generative-ai");

module.exports = async function (req) {
  console.log('🧠 Starting REAL Gemini AI processing');

  // Safely parse payload
  let payload = {};
  try {
    if (req.payload) {
      payload = typeof req.payload === 'string' ? JSON.parse(req.payload) : req.payload;
    } else if (req.body) {
      payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    }
  } catch (e) {
    console.error("❌ Failed to parse payload:", e);
    return { success: false, error: "Invalid JSON payload" };
  }

  const { query_raw, alert_id } = payload;

  if (!query_raw) {
    return { success: false, error: "query_raw is required" };
  }

  try {
    const { GEMINI_API_KEY } = process.env;
    if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY not configured');

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
      Analyze this alert request: "${query_raw}"
      Respond in JSON with:
      {
        "intent": "...",
        "entity": "...",
        "search_queries": [...],
        "monitoring_instructions": "...",
        "confidence_score": 0.95,
        "expected_sources": [...]
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();

    let aiResponse;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) aiResponse = JSON.parse(jsonMatch[0]);
      else throw new Error('No JSON found in AI response');
    } catch {
      aiResponse = {
        intent: "general_monitoring",
        entity: query_raw,
        search_queries: [query_raw],
        monitoring_instructions: `Monitor for any updates related to: ${query_raw}`,
        confidence_score: 0.7,
        expected_sources: ["news_sites", "rss_feeds", "general_web"]
      };
    }

    return {
      success: true,
      alert_id: alert_id || null,
      classification: aiResponse,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error('💥 AI Processing failed:', error);
    return {
      success: false,
      error: error.message,
      fallback_classification: {
        intent: "general_monitoring",
        entity: query_raw,
        search_queries: [query_raw],
        monitoring_instructions: `Monitor for general updates`,
        confidence_score: 0.5,
        expected_sources: ["general_web"]
      },
      timestamp: new Date().toISOString()
    };
  }
};
