"use client";

interface CalorieRingProps {
  consumed: number;
  burned: number;
  goal: number;
  size?: number;
}

export default function CalorieRing({
  consumed,
  burned,
  goal,
  size = 200,
}: CalorieRingProps) {
  const netCalories = consumed - burned;
  const remaining = Math.max(0, goal - netCalories);
  const progress = Math.min((netCalories / goal) * 100, 100);
  
  const strokeWidth = size * 0.08;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const getProgressColor = () => {
    if (progress < 75) return "#10b981"; // emerald
    if (progress < 100) return "#f59e0b"; // amber
    return "#ef4444"; // red
  };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e7e0ec"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getProgressColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-500"
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-[#1d1b20]">{remaining}</span>
        <span className="text-sm text-[#79747e]">remaining</span>
      </div>
    </div>
  );
}
