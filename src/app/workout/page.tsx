"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import BottomNav from "@/components/BottomNav";
import AddWorkoutModal from "@/components/AddWorkoutModal";
import WorkoutList from "@/components/WorkoutList";
import { useWorkoutEntries } from "@/hooks/useWorkoutEntries";
import { FiPlus, FiCalendar, FiChevronLeft, FiChevronRight, FiZap, FiClock, FiLoader } from "react-icons/fi";
import { format, addDays, subDays } from "date-fns";
import { parseMarkdownText } from "@/utils/markdownParser";

export default function WorkoutPage() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [loadingSuggestion, setLoadingSuggestion] = useState(false);
  const { entries, loading: entriesLoading, fetchEntries, addEntry, deleteEntry } = useWorkoutEntries();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    fetchEntries(dateStr);
  }, [selectedDate, fetchEntries]);

  const handlePrevDay = () => setSelectedDate(subDays(selectedDate, 1));
  const handleNextDay = () => setSelectedDate(addDays(selectedDate, 1));
  const isToday = format(selectedDate, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");

  const totalCaloriesBurned = entries.reduce((sum, e) => sum + e.caloriesBurned, 0);
  const totalMinutes = entries.reduce((sum, e) => sum + e.duration, 0);

  const fetchAiSuggestion = async () => {
    setLoadingSuggestion(true);
    try {
      const recentWorkouts = entries.slice(0, 5).map((e) => e.name);
      const res = await fetch("/api/workout-suggestion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weight: userProfile?.weight,
          goal: userProfile?.goal,
          recentWorkouts,
        }),
      });
      const data = await res.json();
      setAiSuggestion(data.suggestion);
    } catch (error) {
      setAiSuggestion("Try a balanced workout: cardio warmup, strength training, and stretching.");
    } finally {
      setLoadingSuggestion(false);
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

  return (
    <div className="min-h-screen bg-[#fef7ff] pb-24">
      {/* Header */}
      <header className="bg-white px-4 py-6 border-b border-[#e7e0ec] shadow-sm">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-[#1d1b20] mb-4">Workout Tracker</h1>
          
          {/* Date Selector */}
          <div className="flex items-center justify-between bg-[#f7f2fa] rounded-2xl p-3">
            <button
              onClick={handlePrevDay}
              className="p-2 text-[#79747e] hover:text-[#1d1b20] transition-colors"
            >
              <FiChevronLeft className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-2 text-[#1d1b20]">
              <FiCalendar className="w-5 h-5 text-[#ba1a1a]" />
              <span className="font-medium">
                {isToday ? "Today" : format(selectedDate, "EEE, MMM d")}
              </span>
            </div>
            
            <button
              onClick={handleNextDay}
              disabled={isToday}
              className="p-2 text-[#79747e] hover:text-[#1d1b20] transition-colors disabled:opacity-50"
            >
              <FiChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Daily Summary */}
        <div className="bg-white rounded-3xl p-4 border border-[#e7e0ec] shadow-md">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-[#ba1a1a]">{entries.length}</p>
              <p className="text-xs text-[#79747e]">Workouts</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1">
                <FiClock className="w-4 h-4 text-[#00639b]" />
                <p className="text-xl font-bold text-[#00639b]">{totalMinutes}</p>
              </div>
              <p className="text-xs text-[#79747e]">Minutes</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1">
                <FiZap className="w-4 h-4 text-[#6750a4]" />
                <p className="text-xl font-bold text-[#6750a4]">{totalCaloriesBurned}</p>
              </div>
              <p className="text-xs text-[#79747e]">Burned</p>
            </div>
          </div>
        </div>

        {/* AI Suggestion */}
        <div className="bg-gradient-to-r from-[#ba1a1a] to-[#d32f2f] rounded-3xl p-4 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-semibold">🤖 AI Workout Suggestion</h3>
            <button
              onClick={fetchAiSuggestion}
              disabled={loadingSuggestion}
              className="px-3 py-1 bg-white/20 rounded-full text-white text-sm hover:bg-white/30 transition-colors disabled:opacity-50"
            >
              {loadingSuggestion ? (
                <FiLoader className="w-4 h-4 animate-spin" />
              ) : (
                "Get Suggestion"
              )}
            </button>
          </div>
          
          {aiSuggestion ? (
            <div className="text-sm space-y-1">{parseMarkdownText(aiSuggestion)}</div>
          ) : (
            <p className="text-white/70 text-sm">
              Click &quot;Get Suggestion&quot; for a personalized workout recommendation based on your recent activity.
            </p>
          )}
        </div>

        {/* Workout List */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#1d1b20]">Workouts</h2>
          </div>
          
          {entriesLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-[#ba1a1a] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <WorkoutList entries={entries} onDelete={deleteEntry} />
          )}
        </div>
      </main>

      {/* Add Button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed right-4 bottom-24 w-14 h-14 bg-[#ba1a1a] rounded-full flex items-center justify-center shadow-lg hover:shadow-xl hover:bg-[#d32f2f] transition-all z-40"
      >
        <FiPlus className="w-6 h-6 text-white" />
      </button>

      {/* Add Workout Modal */}
      <AddWorkoutModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={async (entry) => {
          await addEntry({
            ...entry,
            date: format(selectedDate, "yyyy-MM-dd"),
          });
        }}
      />

      <BottomNav />
    </div>
  );
}
