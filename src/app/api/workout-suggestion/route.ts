import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: NextRequest) {
  try {
    const { weight, goal, recentWorkouts } = await request.json();
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = `Based on the following user stats, suggest a workout for today:
    Weight: ${weight || "Not specified"} kg
    Goal: ${goal || "General fitness"}
    Recent workouts: ${recentWorkouts?.join(", ") || "None logged"}
    
    Provide a brief, actionable workout suggestion (3-5 exercises) that would complement their recent activity.
    Keep it under 150 words and format it nicely with bullet points.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const suggestion = response.text();
    
    return NextResponse.json({ suggestion });
  } catch (error) {
    console.error("Error generating workout suggestion:", error);
    return NextResponse.json(
      {
        suggestion:
          "Try a balanced workout today:\n• 10 min cardio warmup\n• 3 sets of squats (12 reps)\n• 3 sets of push-ups (10 reps)\n• 3 sets of lunges (10 each leg)\n• 5 min stretching cooldown",
      },
      { status: 200 }
    );
  }
}
