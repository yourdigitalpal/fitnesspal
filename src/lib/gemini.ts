import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export const geminiModel = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export async function getMotivationalQuote(): Promise<string> {
  try {
    const prompt = `Generate a short, powerful motivational quote about fitness, health, or staying consistent with diet and exercise. 
    Make it inspiring and actionable. Keep it under 100 words. Return only the quote, no attribution.`;
    
    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error generating motivational quote:", error);
    return "Every rep counts. Every healthy meal matters. Keep pushing forward!";
  }
}

export async function analyzeFood(foodDescription: string): Promise<{
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  suggestions: string;
}> {
  try {
    const prompt = `Analyze the following food item and provide nutritional information in JSON format.
    Food: ${foodDescription}
    
    Provide your response in this exact JSON format (no markdown, just JSON):
    {
      "calories": <number>,
      "protein": <number in grams>,
      "carbs": <number in grams>,
      "fat": <number in grams>,
      "fiber": <number in grams>,
      "suggestions": "<brief health tip about this food>"
    }
    
    Be realistic with the estimates based on typical serving sizes.`;
    
    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error("Invalid response format");
  } catch (error) {
    console.error("Error analyzing food:", error);
    return {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      suggestions: "Unable to analyze food. Please try again.",
    };
  }
}

export async function analyzeFoodImage(imageBase64: string): Promise<{
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  suggestions: string;
}> {
  try {
    const prompt = `Analyze this food image and provide nutritional information in JSON format.
    
    Provide your response in this exact JSON format (no markdown, just JSON):
    {
      "foodName": "<name of the food>",
      "calories": <number>,
      "protein": <number in grams>,
      "carbs": <number in grams>,
      "fat": <number in grams>,
      "fiber": <number in grams>,
      "suggestions": "<brief health tip about this food>"
    }
    
    Be realistic with the estimates based on what you see in the image.`;
    
    const result = await geminiModel.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: imageBase64,
        },
      },
    ]);
    
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error("Invalid response format");
  } catch (error) {
    console.error("Error analyzing food image:", error);
    return {
      foodName: "Unknown Food",
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      suggestions: "Unable to analyze image. Please try again or enter food manually.",
    };
  }
}

export async function getWorkoutSuggestion(
  currentStats: { weight?: number; goal?: string; recentWorkouts?: string[] }
): Promise<string> {
  try {
    const prompt = `Based on the following user stats, suggest a workout for today:
    Weight: ${currentStats.weight || "Not specified"} kg
    Goal: ${currentStats.goal || "General fitness"}
    Recent workouts: ${currentStats.recentWorkouts?.join(", ") || "None logged"}
    
    Provide a brief, actionable workout suggestion (3-5 exercises) that would complement their recent activity.
    Keep it under 150 words.`;
    
    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error getting workout suggestion:", error);
    return "Try a balanced workout: 10 min cardio warmup, 3 sets of squats, push-ups, and planks.";
  }
}
