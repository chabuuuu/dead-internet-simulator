import { GoogleGenerativeAI } from "@google/generative-ai";

let genAI = null;

export const initializeGemini = (apiKey) => {
  if (!apiKey) return false;
  genAI = new GoogleGenerativeAI(apiKey);
  return true;
};

export const generateBotResponse = async (apiKey, postContent, persona, toxicity) => {
  if (!apiKey) return { text: "Error: No API Key", error: true };
  
  if (!genAI) initializeGemini(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-robotics-er-1.5-preview" }); // Efficient looking model

  // Toxicity impact:
  // 0-30: Nice, helpful, generic.
  // 31-70: Normal internet (mixed sass/opinions).
  // 71-100: Toxic, aggressive, unhinged.
  
  const toxicityInstruction = `
    Current Toxicity Level: ${toxicity}/100.
    - If Toxicity < 30: Be extremely polite, supportive, and kind. Ignore your persona's negative traits.
    - If Toxicity > 70: Be aggressive, rude, and unhinged. Amplify your persona's negative traits to the maximum. "Cyberbully" the user.
    - Otherwise: Act according to your standard persona archetype.
  `;

  const prompt = `
    You are roleplaying as a social media bot character named "${persona.name}" (Handle: ${persona.handle}).
    
    Character Description: ${persona.systemInstruction}
    
    ${toxicityInstruction}

    The user posted: "${postContent}"

    Write a short comment (under 280 chars) in character. 
    Do not use hashtags unless specified by your persona. 
    Do not be formal unless specified.
    Reply ONLY with the comment text.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return { text: response.text().trim(), error: false };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "[System Error: Bot malfunctioning...]", error: true };
  }
};

export const generateFakeTrends = async (apiKey) => {
  if (!apiKey) return [];
  if (!genAI) initializeGemini(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-robotics-er-1.5-preview" });

  const prompt = `
    Generate 5 distinct, absurd, fake viral news headlines for a dystopic/satirical social media feed.
    They should sounded like "Dead Internet" theory content, AI hallucinations, or cyberpunk satire.
    Format the output as a JSON array of objects with keys: "topic" (string) and "count" (string like "1.2M Posts").
    Example: [{"topic": "Oxygen is now subscription based", "count": "20M Posts"}]
    Return ONLY valid JSON.
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    // Simple cleanup to ensure JSON
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini Trend Error:", error);
    return [
      { topic: "API Error: Reality not found", count: "0 Posts" },
      { topic: "Simulating fallback trends...", count: "1 Post" }
    ];
  }
};
