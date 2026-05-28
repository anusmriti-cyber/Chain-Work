"use client";

interface UpdateCounterProps {
  used: number;
  max?: number;
}

export default function UpdateCounter({ used, max = 5 }: UpdateCounterProps) {
  const percentage = Math.min((used / max) * 100, 100);
  const remaining = Math.max(max - used, 0);

  let colorClass = "from-emerald-400 to-emerald-500";
  let bgColor = "bg-emerald-50 dark:bg-emerald-950/30";
  let textColor = "text-emerald-700 dark:text-emerald-400";
  let dotColor = "bg-emerald-400";

  if (used >= max) {
    colorClass = "from-red-400 to-red-500";
    bgColor = "bg-red-50 dark:bg-red-950/30";
    textColor = "text-red-700 dark:text-red-400";
    dotColor = "bg-red-400";
  } else if (used >= max - 1) {
    colorClass = "from-red-400 to-red-500";
    bgColor = "bg-red-50 dark:bg-red-950/30";
    textColor = "text-red-700 dark:text-red-400";
    dotColor = "bg-red-400";
  } else if (used >= max - 2) {
    colorClass = "from-amber-400 to-amber-500";
    bgColor = "bg-amber-50 dark:bg-amber-950/30";
    textColor = "text-amber-700 dark:text-amber-400";
    dotColor = "bg-amber-400";
  }

  return (
    <div className={`rounded-xl p-4 ${bgColor} border border-opacity-20 border-current`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${dotColor} ${used < max ? "animate-pulse" : ""}`} />
          <span className={`text-sm font-semibold ${textColor}`}>
            Revisions
          </span>
        </div>
        <span className={`text-xs font-mono ${textColor}`}>
          {used} / {max} used
        </span>
      </div>

      <div className="w-full h-2 bg-white/50 dark:bg-black/20 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${colorClass} transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {remaining > 0 ? (
        <p className={`text-xs mt-2 ${textColor} opacity-80`}>
          {remaining} revision{remaining !== 1 ? "s" : ""} remaining
          {used >= max - 2 && " • Fee applies after limit"}
        </p>
      ) : (
        <p className="text-xs mt-2 text-red-600 dark:text-red-400 font-medium">
          ⚠ Limit reached — 0.001 ETH fee per additional revision
        </p>
      )}
    </div>
  );
}
