"use client";

import { useState } from "react";
import { FiX, FiPlus, FiTrash2 } from "react-icons/fi";
import { WorkoutEntry, Exercise } from "@/types";

interface AddWorkoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (entry: Omit<WorkoutEntry, "id" | "userId" | "createdAt">) => Promise<void>;
}

const workoutTypes = [
  { value: "cardio", label: "Cardio", emoji: "🏃" },
  { value: "strength", label: "Strength", emoji: "💪" },
  { value: "flexibility", label: "Flexibility", emoji: "🧘" },
  { value: "sports", label: "Sports", emoji: "⚽" },
  { value: "other", label: "Other", emoji: "🎯" },
];

const caloriesPerMinute: Record<string, number> = {
  cardio: 10,
  strength: 6,
  flexibility: 3,
  sports: 8,
  other: 5,
};

export default function AddWorkoutModal({
  isOpen,
  onClose,
  onAdd,
}: AddWorkoutModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<WorkoutEntry["type"]>("strength");
  const [duration, setDuration] = useState(30);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const [newExercise, setNewExercise] = useState({
    name: "",
    sets: 3,
    reps: 10,
    weight: 0,
  });

  const addExercise = () => {
    if (!newExercise.name.trim()) return;
    setExercises([...exercises, { ...newExercise }]);
    setNewExercise({ name: "", sets: 3, reps: 10, weight: 0 });
  };

  const removeExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const calculateCalories = () => {
    return Math.round(duration * caloriesPerMinute[type]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      await onAdd({
        name,
        type,
        duration,
        caloriesBurned: calculateCalories(),
        exercises,
        notes,
        date: new Date().toISOString().split("T")[0],
      });
      // Reset form
      setName("");
      setType("strength");
      setDuration(30);
      setExercises([]);
      setNotes("");
      onClose();
    } catch (error) {
      console.error("Error adding workout:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-md">
        <div className="flex items-center justify-between p-4 border-b border-[#e7e0ec]">
          <h2 className="text-xl font-bold text-[#1d1b20]">Log Workout</h2>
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
              Workout Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Morning Gym Session"
              className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#e7e0ec] rounded-xl text-[#1d1b20] placeholder-[#79747e] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#49454f] mb-2">
              Workout Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {workoutTypes.map((wt) => (
                <button
                  key={wt.value}
                  type="button"
                  onClick={() => setType(wt.value as WorkoutEntry["type"])}
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    type === wt.value
                      ? "bg-[#6750a4] text-white"
                      : "bg-[#f7f2fa] text-[#49454f] hover:bg-[#e8def8]"
                  }`}
                >
                  {wt.emoji} {wt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#49454f] mb-2">
              Duration (minutes)
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#e7e0ec] rounded-xl text-[#1d1b20] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
              min="1"
            />
          </div>

          <div className="bg-[#e8def8] rounded-xl p-3">
            <p className="text-sm text-[#49454f]">
              Estimated Calories Burned:{" "}
              <span className="text-[#6750a4] font-bold">{calculateCalories()} kcal</span>
            </p>
          </div>

          {/* Exercises Section */}
          <div>
            <label className="block text-sm font-medium text-[#49454f] mb-2">
              Exercises (Optional)
            </label>
            
            {exercises.length > 0 && (
              <div className="space-y-2 mb-3">
                {exercises.map((ex, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-[#f7f2fa] rounded-xl px-3 py-2"
                  >
                    <span className="text-[#1d1b20] text-sm">
                      {ex.name} - {ex.sets}x{ex.reps}
                      {ex.weight ? ` @ ${ex.weight}kg` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeExercise(index)}
                      className="text-[#ba1a1a] hover:text-[#9a1515]"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={newExercise.name}
                onChange={(e) =>
                  setNewExercise({ ...newExercise, name: e.target.value })
                }
                placeholder="Exercise name"
                className="flex-1 px-3 py-2 bg-[#f7f2fa] border border-[#e7e0ec] rounded-xl text-[#1d1b20] text-sm placeholder-[#79747e] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
              />
              <input
                type="number"
                value={newExercise.sets}
                onChange={(e) =>
                  setNewExercise({ ...newExercise, sets: Number(e.target.value) })
                }
                placeholder="Sets"
                className="w-16 px-2 py-2 bg-[#f7f2fa] border border-[#e7e0ec] rounded-xl text-[#1d1b20] text-sm text-center focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
                min="1"
              />
              <input
                type="number"
                value={newExercise.reps}
                onChange={(e) =>
                  setNewExercise({ ...newExercise, reps: Number(e.target.value) })
                }
                placeholder="Reps"
                className="w-16 px-2 py-2 bg-[#f7f2fa] border border-[#e7e0ec] rounded-xl text-[#1d1b20] text-sm text-center focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
                min="1"
              />
              <button
                type="button"
                onClick={addExercise}
                className="p-2 bg-[#6750a4] text-white rounded-xl hover:bg-[#5a3f99] transition-colors"
              >
                <FiPlus className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#49454f] mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How did the workout feel?"
              rows={2}
              className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#e7e0ec] rounded-xl text-[#1d1b20] placeholder-[#79747e] focus:outline-none focus:ring-2 focus:ring-[#6750a4] resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="w-full py-3 bg-[#6750a4] text-white font-semibold rounded-full hover:bg-[#5a3f99] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Saving..." : "Log Workout"}
          </button>
        </form>
      </div>
    </div>
  );
}
