"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FiActivity, FiZap, FiSmartphone } from "react-icons/fi";
import { GiMeal } from "react-icons/gi";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fef7ff] to-[#f6edff]">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-100/40 to-blue-100/30" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-purple-200/30 rounded-full blur-3xl" />
        
        <div className="relative max-w-md mx-auto px-6 pt-16 pb-24">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-[#6750a4] to-[#7f67be] rounded-3xl flex items-center justify-center shadow-lg shadow-purple-500/20">
              <span className="text-4xl">💪</span>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-4xl font-bold text-[#1d1b20] text-center mb-4">
            Fitness<span className="text-[#6750a4]">Pal</span>
          </h1>
          <p className="text-xl text-[#49454f] text-center mb-8">
            Your AI-Powered Fitness Companion
          </p>

          {/* Features */}
          <div className="space-y-4 mb-10">
            <FeatureItem
              icon={<GiMeal className="w-6 h-6" />}
              title="Track Your Diet"
              description="Log meals and track calories with AI assistance"
              color="emerald"
            />
            <FeatureItem
              icon={<FiActivity className="w-6 h-6" />}
              title="Log Workouts"
              description="Track exercises and calories burned"
              color="orange"
            />
            <FeatureItem
              icon={<FiZap className="w-6 h-6" />}
              title="AI Insights"
              description="Get personalized motivation and food analysis"
              color="purple"
            />
            <FeatureItem
              icon={<FiSmartphone className="w-6 h-6" />}
              title="Works Offline"
              description="Install as app on your phone"
              color="blue"
            />
          </div>

          {/* CTA Buttons */}
          <div className="space-y-3">
            <Link
              href="/signup"
              className="block w-full py-4 bg-[#6750a4] text-white font-semibold text-center rounded-full shadow-md hover:shadow-lg hover:bg-[#7f67be] transition-all"
            >
              Get Started Free
            </Link>
            <Link
              href="/login"
              className="block w-full py-4 bg-white text-[#6750a4] font-semibold text-center rounded-full border-2 border-[#6750a4] hover:bg-[#e8def8] transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-12 border-t border-gray-200">
        <div className="max-w-md mx-auto px-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-3xl font-bold text-[#6750a4]">AI</p>
              <p className="text-sm text-[#79747e] mt-1">Powered</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-[#00639b]">PWA</p>
              <p className="text-sm text-[#79747e] mt-1">Installable</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-[#006e1c]">Free</p>
              <p className="text-sm text-[#79747e] mt-1">Forever</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white py-8 border-t border-gray-200">
        <div className="max-w-md mx-auto px-6 text-center">
          <p className="text-[#79747e] text-sm">
            © 2024 FitnessPal. Built with Next.js, Firebase & Gemini AI
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureItem({
  icon,
  title,
  description,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: "emerald" | "orange" | "purple" | "blue";
}) {
  const colors = {
    emerald: "bg-emerald-500/20 text-emerald-400",
    orange: "bg-orange-500/20 text-orange-400",
    purple: "bg-purple-500/20 text-purple-400",
    blue: "bg-blue-500/20 text-blue-400",
  };

  return (
    <div className="flex items-center gap-4 bg-slate-900/50 rounded-xl p-4 border border-slate-800">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <h3 className="text-white font-semibold">{title}</h3>
        <p className="text-slate-400 text-sm">{description}</p>
      </div>
    </div>
  );
}
