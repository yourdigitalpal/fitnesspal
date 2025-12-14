"use client";

import { WorkoutEntry } from "@/types";
import { FiTrash2, FiClock, FiZap } from "react-icons/fi";
import { FiActivity } from "react-icons/fi";

interface WorkoutListProps {
  entries: WorkoutEntry[];
  onDelete: (id: string) => Promise<void>;
}

const typeColors: Record<string, string> = {
  cardio: "bg-red-500/20 text-red-400",
  strength: "bg-blue-500/20 text-blue-400",
  flexibility: "bg-purple-500/20 text-purple-400",
  sports: "bg-orange-500/20 text-orange-400",
  other: "bg-slate-500/20 text-slate-400",
};

const typeEmojis: Record<string, string> = {
  cardio: "🏃",
  strength: "💪",
  flexibility: "🧘",
  sports: "⚽",
  other: "🎯",
};

export default function WorkoutList({ entries, onDelete }: WorkoutListProps) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-8 text-[#79747e]">
        <FiActivity className="w-12 h-12 mx-auto mb-2 opacity-50" />
        <p>No workouts logged today</p>
        <p className="text-sm">Tap the + button to log your workout</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <div key={entry.id} className="bg-white rounded-3xl p-4 shadow-md">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <span className="text-2xl">{typeEmojis[entry.type]}</span>
              <div>
                <h3 className="text-[#1d1b20] font-semibold">{entry.name}</h3>
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize mt-1 ${typeColors[entry.type]}`}
                >
                  {entry.type}
                </span>
              </div>
            </div>
            <button
              onClick={() => onDelete(entry.id)}
              className="p-2 text-[#79747e] hover:text-[#ba1a1a] transition-colors"
            >
              <FiTrash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex gap-4 mt-3">
            <div className="flex items-center gap-1.5 text-sm text-[#49454f]">
              <FiClock className="w-4 h-4 text-[#79747e]" />
              {entry.duration} min
            </div>
            <div className="flex items-center gap-1.5 text-sm text-[#6750a4]">
              <FiZap className="w-4 h-4" />
              {entry.caloriesBurned} kcal
            </div>
          </div>

          {entry.exercises.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[#e7e0ec]">
              <p className="text-xs text-[#79747e] mb-2">Exercises:</p>
              <div className="flex flex-wrap gap-2">
                {entry.exercises.map((ex, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-[#f7f2fa] rounded-xl text-xs text-[#49454f]"
                  >
                    {ex.name} {ex.sets && ex.reps && `${ex.sets}×${ex.reps}`}
                    {ex.weight && ` @ ${ex.weight}kg`}
                  </span>
                ))}
              </div>
            </div>
          )}

          {entry.notes && (
            <p className="mt-3 text-sm text-[#79747e] italic">{entry.notes}</p>
          )}
        </div>
      ))}
    </div>
  );
}
