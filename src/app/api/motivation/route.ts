import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: NextRequest) {
  try {
    const { caloriesConsumed, caloriesBurned, calorieGoal, workoutCount, totalMinutes } = await request.json();
    
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    // Calculate progress
    const netCalories = caloriesConsumed - caloriesBurned;
    const goalProgress = calorieGoal > 0 ? ((netCalories / calorieGoal) * 100).toFixed(0) : 0;
    
    const prompt = `Generate a personalized, encouraging motivational message for a fitness app user based on their daily progress:

- Calories consumed: ${caloriesConsumed}
- Calories burned from workouts: ${caloriesBurned}
- Daily calorie goal: ${calorieGoal}
- Workouts completed: ${workoutCount}
- Total active minutes: ${totalMinutes}
- Net calories: ${netCalories} (${goalProgress}% of goal)

Create a short, powerful, and personalized motivation message that:
1. Acknowledges their specific progress today
2. Encourages them to stay consistent
3. Is positive and actionable
4. Keeps it under 80 words
5. Speaks directly to them (use "you" and "your")

If they haven't logged anything yet, encourage them to start their day strong.
Return only the motivational message, no title or attribution.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const quote = response.text();
    
    return NextResponse.json({ quote });
  } catch (error) {
    console.error("Error generating quote:", error);
    return NextResponse.json(
      { quote: "Every rep counts. Every healthy meal matters. Keep pushing forward!" },
      { status: 200 }
    );
  }
}
