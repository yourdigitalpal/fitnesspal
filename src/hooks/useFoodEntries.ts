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
import { FoodEntry } from "@/types";

export function useFoodEntries() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<FoodEntry[]>([]);

  const fetchEntries = useCallback(async (date: string) => {
    if (!user || !db) return;
    setLoading(true);
    try {
      const q = query(
        collection(db, "foodEntries"),
        where("userId", "==", user.uid),
        where("date", "==", date),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as FoodEntry[];
      setEntries(data);
    } catch (error) {
      console.error("Error fetching food entries:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const addEntry = async (entry: Omit<FoodEntry, "id" | "userId" | "createdAt">) => {
    if (!user || !db) return;
    setLoading(true);
    try {
      const docRef = await addDoc(collection(db, "foodEntries"), {
        ...entry,
        userId: user.uid,
        createdAt: new Date(),
      });
      const newEntry: FoodEntry = {
        ...entry,
        id: docRef.id,
        userId: user.uid,
        createdAt: new Date(),
      };
      setEntries((prev) => [newEntry, ...prev]);
      return newEntry;
    } catch (error) {
      console.error("Error adding food entry:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateEntry = async (id: string, data: Partial<FoodEntry>) => {
    if (!user || !db) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, "foodEntries", id), data);
      setEntries((prev) =>
        prev.map((entry) => (entry.id === id ? { ...entry, ...data } : entry))
      );
    } catch (error) {
      console.error("Error updating food entry:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteEntry = async (id: string) => {
    if (!user || !db) return;
    setLoading(true);
    try {
      await deleteDoc(doc(db, "foodEntries", id));
      setEntries((prev) => prev.filter((entry) => entry.id !== id));
    } catch (error) {
      console.error("Error deleting food entry:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    entries,
    loading,
    fetchEntries,
    addEntry,
    updateEntry,
    deleteEntry,
  };
}
