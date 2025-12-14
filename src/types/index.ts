export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  weight?: number;
  height?: number;
  age?: number;
  goal?: "lose" | "maintain" | "gain";
  dailyCalorieGoal?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface FoodEntry {
  id: string;
  userId: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  date: string; // YYYY-MM-DD format
  createdAt: Date;
  imageUrl?: string;
}

export interface WorkoutEntry {
  id: string;
  userId: string;
  name: string;
  type: "cardio" | "strength" | "flexibility" | "sports" | "other";
  duration: number; // in minutes
  caloriesBurned: number;
  exercises: Exercise[];
  notes?: string;
  date: string; // YYYY-MM-DD format
  createdAt: Date;
}

export interface Exercise {
  name: string;
  sets?: number;
  reps?: number;
  weight?: number; // in kg
  duration?: number; // in minutes
}

export interface DailyStats {
  date: string;
  totalCaloriesConsumed: number;
  totalCaloriesBurned: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalFiber: number;
  workoutMinutes: number;
}

export interface WeeklyStats {
  week: string;
  avgCaloriesConsumed: number;
  avgCaloriesBurned: number;
  totalWorkouts: number;
  totalWorkoutMinutes: number;
}
