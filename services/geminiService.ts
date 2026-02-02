
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Uses Gemini to "clean" the image by focusing on the clothing item
 * and removing busy backgrounds (returning it on a clean white background).
 */
export const cleanImageBackground = async (base64Image: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
          { text: "Please extract the main clothing item from this image and place it on a solid, pure white background. Ensure the lighting is professional and centered. Only return the image." }
        ]
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Gemini background removal failed:", error);
    return null;
  }
};

export const analyzeFashionItem = async (base64Image: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
            { text: "请分析这张衣物图片。识别它的颜色、材质和风格，并给出一段简短的穿搭建议（中文）。" }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            color: { type: Type.STRING },
            material: { type: Type.STRING },
            style: { type: Type.STRING },
            suggestion: { type: Type.STRING }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini fashion analysis failed:", error);
    return null;
  }
};

export const suggestOutfit = async (itemNames: string[]) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `我有一套包含以下单品的穿搭：${itemNames.join(', ')}。请从时尚角度点评这套搭配，并给出一个0-100的时尚分数。用中文回答。`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            critique: { type: Type.STRING },
            score: { type: Type.NUMBER }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Outfit suggestion failed:", error);
    return null;
  }
};

export const getWeatherSuggestion = async (weatherText: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `当前天气：${weatherText}。请根据这些天气信息，为我的用户提供一条简短（20字以内）且极简风格的今日穿搭建议。用中文回答。`,
    });
    return response.text;
  } catch (error) {
    console.error("Weather suggestion failed:", error);
    return "保持自信，穿出你的风格。";
  }
};
