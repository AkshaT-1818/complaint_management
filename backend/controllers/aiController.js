const axios = require('axios');

exports.analyzeComplaint = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ message: "API key is not configured." });
    }

    const prompt = `
      Analyze the following complaint:
      Title: ${title}
      Description: ${description}
      Category: ${category}
      
      Provide the following strictly in JSON format without any markdown wrappers (just the raw JSON object):
      {
        "priority": "Low/Medium/High",
        "department": "Name of responsible department",
        "summary": "1 sentence summary",
        "autoResponse": "A polite auto-generated response for the user"
      }
    `;

    const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
      model: "google/gemini-2.5-flash",
      max_tokens: 500,
      messages: [{ role: "user", content: prompt }]
    }, {
      headers: {
        "Authorization": `Bearer ${process.env.GEMINI_API_KEY}`,
        "Content-Type": "application/json"
      }
    });

    const aiText = response.data.choices[0].message.content;

    // Parse the JSON response
    let jsonMatch = aiText.match(/\{[\s\S]*\}/);
    let analysisResult = {};
    if (jsonMatch) {
      analysisResult = JSON.parse(jsonMatch[0]);
    } else {
      throw new Error("Failed to parse AI response: " + aiText);
    }

    res.json(analysisResult);
  } catch (error) {
    console.error("AI Analysis Error:", error.response?.data || error.message);
    res.status(500).json({ message: "Error analyzing complaint", error: error.message });
  }
};
