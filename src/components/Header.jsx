import React, { useState, useEffect } from 'react';
import { Sun, Moon, CloudSun, Zap } from 'lucide-react';

export function Header({ userName = "OPERATOR", nickname = "CYBER_01" }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours();
  let greeting = "SYSTEM BOOT // MORNING";
  let GreetingIcon = Sun;

  if (hours >= 12 && hours < 17) {
    greeting = "MIDDAY PROTOCOL // AFTERNOON";
    GreetingIcon = CloudSun;
  } else if (hours >= 17 && hours < 22) {
    greeting = "DUSK OPERATIONAL // EVENING";
    GreetingIcon = CloudSun;
  } else if (hours >= 22 || hours < 5) {
    greeting = "NIGHT CORE // FOCUS ACTIVE";
    GreetingIcon = Moon;
  }

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = time.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).toUpperCase();

  const displayName = userName && userName.trim() ? userName.trim() : 'OPERATOR';
  const displayCallsign = nickname && nickname.trim() ? nickname.trim() : 'UNASSIGNED';

  return (
    <header className="brutal-card p-6 bg-[#ffe600] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 font-mono font-black text-xs tracking-widest text-black bg-white inline-flex px-2 py-1 border-2 border-black shadow-[2px_2px_0px_#000]">
          <GreetingIcon size={14} className="text-black stroke-[3]" />
          <span>{greeting}</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight mt-2 text-black flex items-center gap-3">
          HELLO, {displayName}!
          <Zap className="text-black fill-black" size={32} />
        </h1>
        <div className="flex items-center gap-2 mt-1">
          <span className="font-mono text-xs font-black bg-black text-[#ffe600] px-2 py-0.5 border border-black">
            CALLSIGN: {displayCallsign}
          </span>
          <span className="font-mono font-bold text-xs text-black/80 uppercase tracking-wide">
            [{formattedDate}]
          </span>
        </div>
      </div>

      {/* Retro LCD-style Clock Display */}
      <div className="skeuo-inset bg-[#9ea792] p-4 text-black border-4 border-black min-w-[200px] text-right font-mono">
        <div className="text-[10px] font-bold uppercase tracking-wider text-black/60 mb-0.5">
          DIGITAL CHRONO-SYS
        </div>
        <div className="text-3xl md:text-4xl font-black tracking-widest font-mono text-[#1a2213] drop-shadow-[1px_1px_0px_rgba(255,255,255,0.4)]">
          {formattedTime}
        </div>
      </div>
    </header>
  );
}
