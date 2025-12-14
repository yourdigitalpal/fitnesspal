"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiHome, FiActivity, FiUser } from "react-icons/fi";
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
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-[#e7e0ec]/50 z-50">
      <div className="max-w-md mx-auto px-2 py-1.5">
        <div className="flex justify-around items-center relative">
          {/* Active indicator bar */}
          <div 
            className="absolute top-0 left-0 h-0.5 bg-gradient-to-r from-[#6750a4] to-[#7f67be] transition-all duration-300 ease-out rounded-full"
            style={{
              width: `${100 / navItems.length}%`,
              transform: `translateX(${navItems.findIndex(item => item.href === pathname) * 100}%)`
            }}
          />
          
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex flex-col items-center gap-1 py-2.5 px-4 min-w-[72px] group"
              >
                {/* Icon with scale animation */}
                <div className={`relative transition-all duration-300 ${
                  isActive ? "scale-110" : "scale-100 group-hover:scale-105"
                }`}>
                  {/* Background glow for active state */}
                  {isActive && (
                    <div className="absolute inset-0 bg-[#6750a4]/10 rounded-full scale-150 blur-xl" />
                  )}
                  
                  {/* Icon container */}
                  <div className={`relative p-2 rounded-2xl transition-all duration-300 ${
                    isActive 
                      ? "bg-[#e8def8] text-[#6750a4] shadow-sm" 
                      : "text-[#79747e] group-hover:bg-[#f7f2fa] group-hover:text-[#49454f]"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                
                {/* Label with fade animation */}
                <span className={`text-xs font-medium transition-all duration-300 ${
                  isActive 
                    ? "text-[#6750a4] opacity-100" 
                    : "text-[#79747e] opacity-75 group-hover:opacity-100"
                }`}>
                  {item.label}
                </span>
                
                {/* Active dot indicator */}
                {isActive && (
                  <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#6750a4] rounded-full" />
                )}
              </Link>
            );
          })}
        </div>
      </div>
      
      {/* Bottom safe area for iOS devices */}
      <div className="h-safe-area-inset-bottom bg-white/95 backdrop-blur-lg" />
    </nav>
  );
}
