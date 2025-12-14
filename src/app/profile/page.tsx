"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import BottomNav from "@/components/BottomNav";
import { FiLogOut, FiSave, FiUser, FiTarget, FiLoader } from "react-icons/fi";

export default function ProfilePage() {
  const { user, userProfile, loading, logout, updateUserProfile } = useAuth();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    displayName: "",
    weight: "",
    height: "",
    age: "",
    goal: "maintain" as "lose" | "maintain" | "gain",
    dailyCalorieGoal: "",
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (userProfile) {
      setFormData({
        displayName: userProfile.displayName || "",
        weight: userProfile.weight?.toString() || "",
        height: userProfile.height?.toString() || "",
        age: userProfile.age?.toString() || "",
        goal: userProfile.goal || "maintain",
        dailyCalorieGoal: userProfile.dailyCalorieGoal?.toString() || "2000",
      });
    }
  }, [userProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile({
        displayName: formData.displayName,
        weight: formData.weight ? Number(formData.weight) : undefined,
        height: formData.height ? Number(formData.height) : undefined,
        age: formData.age ? Number(formData.age) : undefined,
        goal: formData.goal,
        dailyCalorieGoal: Number(formData.dailyCalorieGoal) || 2000,
      });
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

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
          <h1 className="text-2xl font-bold text-[#1d1b20]">Profile</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-6 border border-[#e7e0ec] shadow-md text-center">
          <div className="w-20 h-20 bg-[#6750a4] rounded-full mx-auto flex items-center justify-center mb-4">
            {userProfile?.photoURL ? (
              <img
                src={userProfile.photoURL}
                alt={userProfile.displayName}
                className="w-20 h-20 rounded-full object-cover"
              />
            ) : (
              <FiUser className="w-10 h-10 text-white" />
            )}
          </div>
          <h2 className="text-xl font-bold text-[#1d1b20]">{userProfile?.displayName}</h2>
          <p className="text-[#79747e]">{user?.email}</p>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 border border-[#e7e0ec] shadow-md space-y-4">
          <h3 className="text-lg font-semibold text-[#1d1b20] mb-4">Personal Information</h3>

          <div>
            <label className="block text-sm font-medium text-[#49454f] mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#79747e] rounded-xl text-[#1d1b20] placeholder-[#79747e] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#49454f] mb-2">
                Weight (kg)
              </label>
              <input
                type="number"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#79747e] rounded-xl text-[#1d1b20] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
                placeholder="70"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#49454f] mb-2">
                Height (cm)
              </label>
              <input
                type="number"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#79747e] rounded-xl text-[#1d1b20] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
                placeholder="175"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#49454f] mb-2">
                Age
              </label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#79747e] rounded-xl text-[#1d1b20] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
                placeholder="25"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#49454f] mb-2">
              Fitness Goal
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["lose", "maintain", "gain"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setFormData({ ...formData, goal: g })}
                  className={`px-3 py-2 rounded-full text-sm font-medium capitalize transition-colors ${
                    formData.goal === g
                      ? "bg-[#6750a4] text-white"
                      : "bg-[#f7f2fa] text-[#49454f] hover:bg-[#e8def8]"
                  }`}
                >
                  {g === "lose" ? "🔥 Lose" : g === "maintain" ? "⚖️ Maintain" : "💪 Gain"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#49454f] mb-2">
              <FiTarget className="inline w-4 h-4 mr-1" />
              Daily Calorie Goal
            </label>
            <input
              type="number"
              value={formData.dailyCalorieGoal}
              onChange={(e) => setFormData({ ...formData, dailyCalorieGoal: e.target.value })}
              className="w-full px-4 py-3 bg-[#f7f2fa] border border-[#79747e] rounded-xl text-[#1d1b20] focus:outline-none focus:ring-2 focus:ring-[#6750a4]"
              placeholder="2000"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-[#6750a4] text-white font-semibold rounded-full hover:shadow-lg hover:bg-[#7f67be] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <FiLoader className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <FiSave className="w-5 h-5" />
                Save Changes
              </>
            )}
          </button>
        </form>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full py-3 bg-[#ffebe9] text-[#ba1a1a] font-semibold rounded-full hover:bg-[#ffdad6] transition-colors flex items-center justify-center gap-2 border border-[#ba1a1a]/20"
        >
          <FiLogOut className="w-5 h-5" />
          Sign Out
        </button>
      </main>

      <BottomNav />
    </div>
  );
}
