import React, { useState, useEffect } from 'react';
import { Sun, Moon, CloudSun, Sparkles, Clock } from 'lucide-react';

export const Header = React.memo(function Header({ userName = "Alex", _nickname = "Personal" }) {
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours();
  let greeting = "Good morning";
  let GreetingIcon = Sun;

  if (hours >= 12 && hours < 17) {
    greeting = "Good afternoon";
    GreetingIcon = CloudSun;
  } else if (hours >= 17 && hours < 22) {
    greeting = "Good evening";
    GreetingIcon = CloudSun;
  } else if (hours >= 22 || hours < 5) {
    greeting = "Good night";
    GreetingIcon = Moon;
  }

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = time.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  const displayName = userName && userName.trim() ? userName.trim() : 'Alex';

  return (
    <header className="apple-card p-6 md:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden transition-all duration-300">
      {/* Background Ambient Glow Accent */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 bg-black/[0.04] dark:bg-white/[0.08] px-3 py-1 rounded-full text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
          <GreetingIcon size={13} className="text-amber-500 dark:text-amber-400" />
          <span>{greeting}</span>
          <span className="text-slate-400">•</span>
          <span className="text-slate-500 dark:text-slate-400">{formattedDate}</span>
        </div>

        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
          Welcome back, {displayName}
          <Sparkles className="text-amber-400 fill-amber-400" size={24} />
        </h1>

        <div className="flex items-center gap-2 mt-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">
            Ready for a productive day
          </span>
        </div>
      </div>

      {/* Clock Display Card */}
      <div className="relative z-10 apple-inset px-5 py-4 min-w-[200px] text-right bg-white/40 dark:bg-black/20 backdrop-blur-xl border border-black/[0.05] dark:border-white/[0.08] shadow-sm rounded-2xl">
        <div className="flex items-center justify-end gap-1.5 text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400 mb-0.5">
          <Clock size={12} className="stroke-[2.5]" />
          <span>TIME</span>
        </div>
        <div className="text-3xl md:text-4xl font-semibold tracking-tight font-mono text-slate-900 dark:text-white tabular-nums">
          {formattedTime}
        </div>
      </div>
    </header>
  );
});
