"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiHome, FiPlusCircle, FiActivity, FiUser } from "react-icons/fi";
import { GiMeal } from "react-icons/gi";

const navItems = [
  { href: "/dashboard", icon: FiHome, label: "Home" },
  { href: "/diet", icon: GiMeal, label: "Diet" },
  { href: "/workout", icon: FiActivity, label: "Workout" },
  { href: "/profile", icon: FiUser, label: "Profile" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#e7e0ec] px-4 py-2 z-50 shadow-lg">
      <div className="max-w-md mx-auto flex justify-around items-center">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
                isActive
                  ? "text-[#6750a4] bg-[#e8def8]"
                  : "text-[#79747e] hover:text-[#49454f] hover:bg-[#f7f2fa]"
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
