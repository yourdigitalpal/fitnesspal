"use client";

import { useEffect, useState } from "react";
import { FiRefreshCw, FiClock } from "react-icons/fi";
import { parseMarkdownText } from "@/utils/markdownParser";

interface MotivationalQuoteProps {
  getQuote: () => Promise<string>;
  userData: {
    caloriesConsumed: number;
    caloriesBurned: number;
    calorieGoal: number;
    workoutCount: number;
    totalMinutes: number;
  };
}

const STORAGE_KEY = "fitnesspal_motivation";
const STORAGE_DATE_KEY = "fitnesspal_motivation_date";

export default function MotivationalQuote({ getQuote, userData }: MotivationalQuoteProps) {
  const [quote, setQuote] = useState("");
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  const fetchQuote = async (isManual = false) => {
    setLoading(true);
    try {
      const newQuote = await getQuote();
      setQuote(newQuote);
      
      // Store quote and timestamp
      const now = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY, newQuote);
      localStorage.setItem(STORAGE_DATE_KEY, now);
      setLastUpdated(now);
    } catch (error) {
      setQuote("Every step forward is a step toward your goals. Keep moving!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check if we have a cached quote from today
    const cachedQuote = localStorage.getItem(STORAGE_KEY);
    const cachedDate = localStorage.getItem(STORAGE_DATE_KEY);
    
    if (cachedQuote && cachedDate) {
      const lastUpdateDate = new Date(cachedDate);
      const today = new Date();
      
      // Check if the cached quote is from today
      const isSameDay = lastUpdateDate.toDateString() === today.toDateString();
      
      if (isSameDay) {
        // Use cached quote
        setQuote(cachedQuote);
        setLastUpdated(cachedDate);
        setLoading(false);
        return;
      }
    }
    
    // No cached quote or it's from a previous day, fetch new one
    fetchQuote();
  }, []);

  const getTimeAgo = () => {
    if (!lastUpdated) return "";
    
    const now = new Date();
    const updated = new Date(lastUpdated);
    const diffMs = now.getTime() - updated.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return "Today";
  };

  return (
    <div className="bg-gradient-to-r from-[#6750a4] to-[#7f67be] rounded-3xl p-4 relative overflow-hidden shadow-md">
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-2">
          <div>
            <span className="text-xs font-medium text-purple-100 uppercase tracking-wider">
              💪 Daily Motivation
            </span>
            {lastUpdated && (
              <div className="flex items-center gap-1 mt-1">
                <FiClock className="w-3 h-3 text-purple-200" />
                <span className="text-xs text-purple-200">{getTimeAgo()}</span>
              </div>
            )}
          </div>
          <button
            onClick={() => fetchQuote(true)}
            disabled={loading}
            className="p-1.5 text-purple-100 hover:text-white transition-colors disabled:opacity-50 hover:bg-white/10 rounded-lg"
            title="Refresh motivation"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
        
        {loading ? (
          <div className="h-16 flex items-center">
            <div className="animate-pulse bg-white/20 rounded h-4 w-full" />
          </div>
        ) : (
          <div className="text-white font-medium leading-relaxed space-y-1">
            {parseMarkdownText(quote)}
          </div>
        )}
      </div>
    </div>
  );
}
