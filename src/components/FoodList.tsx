"use client";

import { FoodEntry } from "@/types";
import { FiTrash2 } from "react-icons/fi";
import { GiMeal } from "react-icons/gi";

interface FoodListProps {
  entries: FoodEntry[];
  onDelete: (id: string) => Promise<void>;
}

const mealIcons: Record<string, string> = {
  breakfast: "🍳",
  lunch: "🥗",
  dinner: "🍽️",
  snack: "🍎",
};

export default function FoodList({ entries, onDelete }: FoodListProps) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-8 text-[#79747e]">
        <GiMeal className="w-12 h-12 mx-auto mb-2 opacity-50" />
        <p>No meals logged today</p>
        <p className="text-sm">Tap the + button to add your first meal</p>
      </div>
    );
  }

  const groupedEntries = entries.reduce((acc, entry) => {
    if (!acc[entry.mealType]) {
      acc[entry.mealType] = [];
    }
    acc[entry.mealType].push(entry);
    return acc;
  }, {} as Record<string, FoodEntry[]>);

  return (
    <div className="space-y-4">
      {(["breakfast", "lunch", "dinner", "snack"] as const).map((mealType) => {
        const mealEntries = groupedEntries[mealType];
        if (!mealEntries || mealEntries.length === 0) return null;

        const totalCalories = mealEntries.reduce((sum, e) => sum + e.calories, 0);

        return (
          <div key={mealType} className="bg-white rounded-3xl overflow-hidden shadow-md">
            <div className="flex items-center justify-between px-4 py-3 bg-[#f7f2fa]">
              <div className="flex items-center gap-2">
                <span className="text-xl">{mealIcons[mealType]}</span>
                <span className="font-semibold text-[#1d1b20] capitalize">{mealType}</span>
              </div>
              <span className="text-[#6750a4] font-medium">{totalCalories} kcal</span>
            </div>
            
            <div className="divide-y divide-[#e7e0ec]">
              {mealEntries.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between px-4 py-3">
                  <div className="flex-1">
                    <p className="text-[#1d1b20] font-medium">{entry.name}</p>
                    <div className="flex gap-3 text-xs text-[#79747e] mt-1">
                      <span>P: {entry.protein}g</span>
                      <span>C: {entry.carbs}g</span>
                      <span>F: {entry.fat}g</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[#49454f]">{entry.calories} kcal</span>
                    <button
                      onClick={() => onDelete(entry.id)}
                      className="p-2 text-[#79747e] hover:text-[#ba1a1a] transition-colors"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
