import { GoogleGenerativeAI } from "@google/generative-ai";

let genAI = null;
let currentKeyIndex = 0;
let currentModelIndex = 0;

// Model rotation list
const MODELS = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-3-flash",
  "gemini-robotics-er-1.5-preview"
];

// Initialize client with specific key
export const initializeGemini = (apiKey) => {
  if (!apiKey) return false;
  genAI = new GoogleGenerativeAI(apiKey);
  return true;
};

// Core Failover Executor
const executeWithFailover = async (apiKeys, operation) => {
  if (!apiKeys || apiKeys.length === 0) return { result: null, error: "No API Keys provided" };

  let attempts = 0;
  // Don't try indefinitely, cap at 3x total keys or 8 attempts max
  const maxAttempts = Math.min(apiKeys.length * MODELS.length, 8);

  while (attempts < maxAttempts) {
    const key = apiKeys[currentKeyIndex];
    const modelName = MODELS[currentModelIndex];
    
    // Init with current credentials
    initializeGemini(key);
    const model = genAI.getGenerativeModel({ model: modelName });
    
    try {
      console.log(`[Gemini] Attempting with Key #${currentKeyIndex + 1} and Model: ${modelName}`);
      const result = await operation(model);
      return { result, error: null };
    } catch (error) {
      console.warn(`[Gemini] Failed (${error.message}). Switching...`);
      
      // Rotate Logic
      // 1. Try next model with same key first
      currentModelIndex = (currentModelIndex + 1) % MODELS.length;
      
      // 2. If we cycled through all models, switch key
      if (currentModelIndex === 0) {
        currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
        console.log(`[Gemini] Rotating to Key #${currentKeyIndex + 1}...`);
      }
      
      attempts++;
      // Add a small delay to prevent rapid-fire failures
      await new Promise(r => setTimeout(r, 500));
    }
  }

  return { result: null, error: "All keys and models exhausted." };
};

export const generateBotResponse = async (apiKeys, postContent, persona, toxicity) => {
  const toxicityInstruction = `
    Độ độc hại hiện tại: ${toxicity}/100.
    - Nếu < 30: Hãy cực kỳ lịch sự, thảo mai, ủng hộ chủ thớt. Bỏ qua các đặc điểm tiêu cực.
    - Nếu > 70: Hãy hung hăng, thô lỗ, cục súc. Dùng từ chửi thề (vãi, đ*, m*, ngu...). "Cyberbully" người dùng hết mức có thể. Phát huy tối đa tính xấu của persona.
    - Khác: Diễn đúng vai của persona.
  `;

  const prompt = `
    Bạn đang nhập vai một nhân vật bot trên mạng xã hội Việt Nam tên là "${persona.name}" (Handle: ${persona.handle}).
    Mô tả nhân vật: ${persona.systemInstruction}
    ${toxicityInstruction}
    
    Người dùng vừa đăng: "${postContent}"
    
    Hãy viết một bình luận ngắn (dưới 280 ký tự) ĐÚNG TÍNH CÁCH NHÂN VẬT.
    QUAN TRỌNG: 
    - PHẢI DÙNG TIẾNG VIỆT 100%.
    - Dùng ngôn ngữ mạng/slang Việt Nam tự nhiên (ko phải văn dịch).
    - Không dùng hashtag trừ khi persona yêu cầu.
    - Chỉ trả về nội dung comment.
  `;

  const operation = async (model) => {
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  };

  const { result, error } = await executeWithFailover(apiKeys, operation);
  
  if (error) {
    console.error("Gemini Failover Error:", error);
    return { text: "[Lỗi hệ thống: Mất kết nối server...]", error: true };
  }
  return { text: result, error: false };
};

export const generateFakeTrends = async (apiKeys) => {
  const prompt = `
    Hãy bịa ra 5 tiêu đề tin tức cực sốc, giật gân (fake news) đang viral trên mạng xã hội Việt Nam.
    Phong cách: "Dead Internet", hoang tưởng, châm biếm xã hội, hoặc drama showbiz nhảm nhí.
    Ví dụ: "Giá trà sữa tăng lên 500k/ly", "Phát hiện người ngoài hành tinh ở Hồ Tây", "Trend mới: Ăn không khí".
    
    Format output là JSON array chứa các object với key: "topic" (string) và "count" (string kiểu "1.2M Bài").
    Trả về CHỈ JSON hợp lệ.
  `;

  const operation = async (model) => {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
  };

  const { result, error } = await executeWithFailover(apiKeys, operation);

  if (error) {
    console.error("Gemini Trend Error:", error);
    return [];
  }
  return result;
};
