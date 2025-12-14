"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import BottomNav from "@/components/BottomNav";
import CalorieRing from "@/components/CalorieRing";
import MotivationalQuote from "@/components/MotivationalQuote";
import { useFoodEntries } from "@/hooks/useFoodEntries";
import { useWorkoutEntries } from "@/hooks/useWorkoutEntries";
import { FiPlus, FiTrendingUp, FiActivity, FiTarget } from "react-icons/fi";
import { GiMeal } from "react-icons/gi";
import Link from "next/link";
import { format } from "date-fns";

export default function DashboardPage() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const { entries: foodEntries, fetchEntries: fetchFoodEntries } = useFoodEntries();
  const { entries: workoutEntries, fetchEntries: fetchWorkoutEntries } = useWorkoutEntries();
  const [todayStats, setTodayStats] = useState({
    caloriesConsumed: 0,
    caloriesBurned: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    fetchFoodEntries(today);
    fetchWorkoutEntries(today);
  }, [fetchFoodEntries, fetchWorkoutEntries]);

  useEffect(() => {
    const caloriesConsumed = foodEntries.reduce((sum, e) => sum + e.calories, 0);
    const caloriesBurned = workoutEntries.reduce((sum, e) => sum + e.caloriesBurned, 0);
    const protein = foodEntries.reduce((sum, e) => sum + e.protein, 0);
    const carbs = foodEntries.reduce((sum, e) => sum + e.carbs, 0);
    const fat = foodEntries.reduce((sum, e) => sum + e.fat, 0);

    setTodayStats({ caloriesConsumed, caloriesBurned, protein, carbs, fat });
  }, [foodEntries, workoutEntries]);

  const fetchMotivation = async () => {
    try {
      const res = await fetch("/api/motivation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caloriesConsumed: todayStats.caloriesConsumed,
          caloriesBurned: todayStats.caloriesBurned,
          calorieGoal: dailyGoal,
          workoutCount: workoutEntries.length,
          totalMinutes: workoutEntries.reduce((sum, e) => sum + e.duration, 0),
        }),
      });
      const data = await res.json();
      return data.quote;
    } catch {
      return "Every step counts. Keep moving forward!";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fef7ff] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#6750a4] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const dailyGoal = userProfile?.dailyCalorieGoal || 2000;

  return (
    <div className="min-h-screen bg-[#fef7ff] pb-24">
      {/* Header */}
      <header className="bg-white px-4 py-6 border-b border-[#e7e0ec] shadow-sm">
        <div className="max-w-md mx-auto">
          <p className="text-[#79747e] text-sm">{format(new Date(), "EEEE, MMMM d")}</p>
          <h1 className="text-2xl font-bold text-[#1d1b20] mt-1">
            Hello, {userProfile?.displayName?.split(" ")[0] || "there"}! 👋
          </h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Motivational Quote */}
        <MotivationalQuote 
          getQuote={fetchMotivation}
          userData={{
            caloriesConsumed: todayStats.caloriesConsumed,
            caloriesBurned: todayStats.caloriesBurned,
            calorieGoal: dailyGoal,
            workoutCount: workoutEntries.length,
            totalMinutes: workoutEntries.reduce((sum, e) => sum + e.duration, 0),
          }}
        />

        {/* Calorie Overview */}
        <div className="bg-white rounded-3xl p-6 border border-[#e7e0ec] shadow-md">
          <h2 className="text-lg font-semibold text-[#1d1b20] mb-4">Today&apos;s Calories</h2>
          
          <div className="flex items-center justify-center mb-6">
            <CalorieRing
              consumed={todayStats.caloriesConsumed}
              burned={todayStats.caloriesBurned}
              goal={dailyGoal}
              size={180}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-[#006e1c] mb-1">
                <GiMeal className="w-4 h-4" />
                <span className="font-bold">{todayStats.caloriesConsumed}</span>
              </div>
              <p className="text-xs text-[#79747e]">Eaten</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-[#ba1a1a] mb-1">
                <FiActivity className="w-4 h-4" />
                <span className="font-bold">{todayStats.caloriesBurned}</span>
              </div>
              <p className="text-xs text-[#79747e]">Burned</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-[#6750a4] mb-1">
                <FiTarget className="w-4 h-4" />
                <span className="font-bold">{dailyGoal}</span>
              </div>
              <p className="text-xs text-[#79747e]">Goal</p>
            </div>
          </div>
        </div>

        {/* Macros Overview */}
        <div className="bg-white rounded-3xl p-6 border border-[#e7e0ec] shadow-md">
          <h2 className="text-lg font-semibold text-[#1d1b20] mb-4">Macronutrients</h2>
          
          <div className="space-y-3">
            <MacroBar label="Protein" value={todayStats.protein} max={150} color="bg-[#00639b]" unit="g" />
            <MacroBar label="Carbs" value={todayStats.carbs} max={250} color="bg-[#7f5700]" unit="g" />
            <MacroBar label="Fat" value={todayStats.fat} max={70} color="bg-[#ba1a1a]" unit="g" />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Link
            href="/diet"
            className="bg-[#6750a4] rounded-3xl p-4 flex flex-col items-center justify-center gap-2 hover:shadow-lg transition-shadow"
          >
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <FiPlus className="w-6 h-6 text-white" />
            </div>
            <span className="text-white font-medium">Log Food</span>
          </Link>
          
          <Link
            href="/workout"
            className="bg-[#ba1a1a] rounded-3xl p-4 flex flex-col items-center justify-center gap-2 hover:shadow-lg transition-shadow"
          >
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <FiActivity className="w-6 h-6 text-white" />
            </div>
            <span className="text-white font-medium">Log Workout</span>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-3xl p-6 border border-[#e7e0ec] shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#1d1b20]">Today&apos;s Activity</h2>
            <FiTrendingUp className="w-5 h-5 text-[#6750a4]" />
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-[#e7e0ec]">
              <span className="text-[#79747e]">Meals logged</span>
              <span className="text-[#1d1b20] font-medium">{foodEntries.length}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#e7e0ec]">
              <span className="text-[#79747e]">Workouts completed</span>
              <span className="text-[#1d1b20] font-medium">{workoutEntries.length}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-[#79747e]">Active minutes</span>
              <span className="text-[#1d1b20] font-medium">
                {workoutEntries.reduce((sum, e) => sum + e.duration, 0)} min
              </span>
            </div>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

function MacroBar({
  label,
  value,
  max,
  color,
  unit,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  unit: string;
}) {
  const percentage = Math.min((value / max) * 100, 100);
  
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-[#49454f]">{label}</span>
        <span className="text-sm text-[#79747e]">
          {value}{unit} / {max}{unit}
        </span>
      </div>
      <div className="h-2 bg-[#e7e0ec] rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
