"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import BottomNav from "@/components/BottomNav";
import AddFoodModal from "@/components/AddFoodModal";
import FoodList from "@/components/FoodList";
import { useFoodEntries } from "@/hooks/useFoodEntries";
import { FiPlus, FiCalendar, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { format, addDays, subDays } from "date-fns";

export default function DietPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  const { entries, loading: entriesLoading, fetchEntries, addEntry, deleteEntry } = useFoodEntries();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    fetchEntries(dateStr);
  }, [selectedDate, fetchEntries]);

  const analyzeFood = async (description: string) => {
    const res = await fetch("/api/analyze-food", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ food: description }),
    });
    return res.json();
  };

  const handlePrevDay = () => setSelectedDate(subDays(selectedDate, 1));
  const handleNextDay = () => setSelectedDate(addDays(selectedDate, 1));
  const isToday = format(selectedDate, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");

  const totalCalories = entries.reduce((sum, e) => sum + e.calories, 0);
  const totalProtein = entries.reduce((sum, e) => sum + e.protein, 0);
  const totalCarbs = entries.reduce((sum, e) => sum + e.carbs, 0);
  const totalFat = entries.reduce((sum, e) => sum + e.fat, 0);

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
          <h1 className="text-2xl font-bold text-[#1d1b20] mb-4">Diet Tracker</h1>
          
          {/* Date Selector */}
          <div className="flex items-center justify-between bg-[#f7f2fa] rounded-2xl p-3">
            <button
              onClick={handlePrevDay}
              className="p-2 text-[#79747e] hover:text-[#1d1b20] transition-colors"
            >
              <FiChevronLeft className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-2 text-[#1d1b20]">
              <FiCalendar className="w-5 h-5 text-[#6750a4]" />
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
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-[#6750a4]">{totalCalories}</p>
              <p className="text-xs text-[#79747e]">Calories</p>
            </div>
            <div>
              <p className="text-xl font-bold text-[#00639b]">{totalProtein}g</p>
              <p className="text-xs text-[#79747e]">Protein</p>
            </div>
            <div>
              <p className="text-xl font-bold text-[#7f5700]">{totalCarbs}g</p>
              <p className="text-xs text-[#79747e]">Carbs</p>
            </div>
            <div>
              <p className="text-xl font-bold text-[#ba1a1a]">{totalFat}g</p>
              <p className="text-xs text-[#79747e]">Fat</p>
            </div>
          </div>
        </div>

        {/* Food List */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#1d1b20]">Meals</h2>
          </div>
          
          {entriesLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-[#6750a4] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <FoodList entries={entries} onDelete={deleteEntry} />
          )}
        </div>
      </main>

      {/* Add Button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed right-4 bottom-24 w-14 h-14 bg-[#6750a4] rounded-full flex items-center justify-center shadow-lg hover:shadow-xl hover:bg-[#7f67be] transition-all z-40"
      >
        <FiPlus className="w-6 h-6 text-white" />
      </button>

      {/* Add Food Modal */}
      <AddFoodModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={async (entry) => {
          await addEntry({
            ...entry,
            date: format(selectedDate, "yyyy-MM-dd"),
          });
        }}
        onAnalyzeFood={analyzeFood}
      />

      <BottomNav />
    </div>
  );
}
