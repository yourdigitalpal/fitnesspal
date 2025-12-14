"use client";

import { useState } from "react";
import { FiX, FiCamera, FiLoader } from "react-icons/fi";
import { FoodEntry } from "@/types";

interface AddFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (entry: Omit<FoodEntry, "id" | "userId" | "createdAt">) => Promise<void>;
  onAnalyzeFood: (description: string) => Promise<{
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  }>;
}

export default function AddFoodModal({
  isOpen,
  onClose,
  onAdd,
  onAnalyzeFood,
}: AddFoodModalProps) {
  const [name, setName] = useState("");
  const [mealType, setMealType] = useState<"breakfast" | "lunch" | "dinner" | "snack">("lunch");
  const [calories, setCalories] = useState(0);
  const [protein, setProtein] = useState(0);
  const [carbs, setCarbs] = useState(0);
  const [fat, setFat] = useState(0);
  const [fiber, setFiber] = useState(0);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    if (!name.trim()) return;
    setAnalyzing(true);
    try {
      const result = await onAnalyzeFood(name);
      setCalories(result.calories);
      setProtein(result.protein);
      setCarbs(result.carbs);
      setFat(result.fat);
      setFiber(result.fiber);
    } catch (error) {
      console.error("Error analyzing food:", error);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      await onAdd({
        name,
        mealType,
        calories,
        protein,
        carbs,
        fat,
        fiber,
        date: new Date().toISOString().split("T")[0],
      });
      // Reset form
      setName("");
      setCalories(0);
      setProtein(0);
      setCarbs(0);
      setFat(0);
      setFiber(0);
      onClose();
    } catch (error) {
      console.error("Error adding food:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-md">
        <div className="flex items-center justify-between p-4 border-b border-[#e7e0ec]">
          <h2 className="text-xl font-bold text-[#1d1b20]">Add Food</h2>
          <button
            onClick={onClose}
            className="p-2 text-[#79747e] hover:text-[#1d1b20] transition-colors"
          >
            <FiX className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#49454f] mb-2">
              Food Name
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Grilled chicken salad"
                className="flex-1 px-4 py-3 bg-[#f7f2fa] border border-[#e7e0ec] rounded-xl text-[#1d1b20] placeholder-[#79747e] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
                required
              />
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing || !name.trim()}
                className="px-4 py-3 bg-[#6750a4] text-white rounded-xl hover:bg-[#5a3f99] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {analyzing ? (
                  <FiLoader className="w-5 h-5 animate-spin" />
                ) : (
                  "AI Analyze"
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#49454f] mb-2">
              Meal Type
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(["breakfast", "lunch", "dinner", "snack"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMealType(type)}
                  className={`px-3 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${
                    mealType === type
                      ? "bg-[#6750a4] text-white"
                      : "bg-[#f7f2fa] text-[#49454f] hover:bg-[#e8def8]"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#49454f] mb-2">
                Calories
              </label>
              <input
                type="number"
                value={calories}
                onChange={(e) => setCalories(Number(e.target.value))}
                className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#e7e0ec] rounded-xl text-[#1d1b20] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#49454f] mb-2">
                Protein (g)
              </label>
              <input
                type="number"
                value={protein}
                onChange={(e) => setProtein(Number(e.target.value))}
                className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#e7e0ec] rounded-xl text-[#1d1b20] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#49454f] mb-2">
                Carbs (g)
              </label>
              <input
                type="number"
                value={carbs}
                onChange={(e) => setCarbs(Number(e.target.value))}
                className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#e7e0ec] rounded-xl text-[#1d1b20] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#49454f] mb-2">
                Fat (g)
              </label>
              <input
                type="number"
                value={fat}
                onChange={(e) => setFat(Number(e.target.value))}
                className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#e7e0ec] rounded-xl text-[#1d1b20] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
                min="0"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="w-full py-3 bg-[#6750a4] text-white font-semibold rounded-full hover:bg-[#5a3f99] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Adding..." : "Add Food"}
          </button>
        </form>
      </div>
    </div>
  );
}
