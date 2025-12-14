"use client";

import { useState, useCallback } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  getDocs,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { WorkoutEntry } from "@/types";

export function useWorkoutEntries() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<WorkoutEntry[]>([]);

  const fetchEntries = useCallback(async (date?: string) => {
    if (!user || !db) return;
    setLoading(true);
    try {
      let q;
      if (date) {
        q = query(
          collection(db, "workoutEntries"),
          where("userId", "==", user.uid),
          where("date", "==", date),
          orderBy("createdAt", "desc")
        );
      } else {
        q = query(
          collection(db, "workoutEntries"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc")
        );
      }
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as WorkoutEntry[];
      setEntries(data);
    } catch (error) {
      console.error("Error fetching workout entries:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const addEntry = async (entry: Omit<WorkoutEntry, "id" | "userId" | "createdAt">) => {
    if (!user || !db) return;
    setLoading(true);
    try {
      const docRef = await addDoc(collection(db, "workoutEntries"), {
        ...entry,
        userId: user.uid,
        createdAt: new Date(),
      });
      const newEntry: WorkoutEntry = {
        ...entry,
        id: docRef.id,
        userId: user.uid,
        createdAt: new Date(),
      };
      setEntries((prev) => [newEntry, ...prev]);
      return newEntry;
    } catch (error) {
      console.error("Error adding workout entry:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateEntry = async (id: string, data: Partial<WorkoutEntry>) => {
    if (!user || !db) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, "workoutEntries", id), data);
      setEntries((prev) =>
        prev.map((entry) => (entry.id === id ? { ...entry, ...data } : entry))
      );
    } catch (error) {
      console.error("Error updating workout entry:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteEntry = async (id: string) => {
    if (!user || !db) return;
    setLoading(true);
    try {
      await deleteDoc(doc(db, "workoutEntries", id));
      setEntries((prev) => prev.filter((entry) => entry.id !== id));
    } catch (error) {
      console.error("Error deleting workout entry:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getCaloriesBurnedToday = useCallback(async (): Promise<number> => {
    if (!user || !db) return 0;
    const today = new Date().toISOString().split("T")[0];
    const q = query(
      collection(db, "workoutEntries"),
      where("userId", "==", user.uid),
      where("date", "==", today)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.reduce((total, doc) => {
      const data = doc.data();
      return total + (data.caloriesBurned || 0);
    }, 0);
  }, [user]);

  return {
    entries,
    loading,
    fetchEntries,
    addEntry,
    updateEntry,
    deleteEntry,
    getCaloriesBurnedToday,
  };
}
