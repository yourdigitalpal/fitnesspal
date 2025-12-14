import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: NextRequest) {
  try {
    const { food, imageBase64 } = await request.json();
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    let prompt: string;
    let content: any[];
    
    if (imageBase64) {
      prompt = `Analyze this food image and provide nutritional information in JSON format.
      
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
      
      Be realistic with the estimates based on typical serving sizes.`;
      
      content = [
        prompt,
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: imageBase64,
          },
        },
      ];
    } else {
      prompt = `Analyze the following food item and provide nutritional information in JSON format.
      Food: ${food}
      
      Provide your response in this exact JSON format (no markdown, just JSON):
      {
        "foodName": "${food}",
        "calories": <number>,
        "protein": <number in grams>,
        "carbs": <number in grams>,
        "fat": <number in grams>,
        "fiber": <number in grams>,
        "suggestions": "<brief health tip about this food>"
      }
      
      Be realistic with the estimates based on typical serving sizes.`;
      
      content = [prompt];
    }
    
    const result = await model.generateContent(content);
    const response = await result.response;
    const text = response.text();
    
    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0]);
      return NextResponse.json(data);
    }
    
    throw new Error("Invalid response format");
  } catch (error) {
    console.error("Error analyzing food:", error);
    return NextResponse.json(
      {
        foodName: "Unknown",
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        suggestions: "Unable to analyze food. Please enter nutrition manually.",
      },
      { status: 200 }
    );
  }
}
