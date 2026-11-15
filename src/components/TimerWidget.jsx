import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, BookmarkCheck, Trash2 } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { playChime, formatTime } from '../utils/timeUtils';

const MODES = {
  POMODORO: { name: '25m Focus', duration: 25 * 60, accent: '#0071e3', badge: 'Focus' },
  SHORT_BREAK: { name: '5m Break', duration: 5 * 60, accent: '#34c759', badge: 'Short Break' },
  LONG_BREAK: { name: '15m Break', duration: 15 * 60, accent: '#5856d6', badge: 'Long Break' },
  STOPWATCH: { name: 'Stopwatch', duration: 0, accent: '#ff9500', badge: 'Stopwatch' }
};

export const TimerWidget = React.memo(function TimerWidget() {
  const [currentModeKey, setCurrentModeKey] = useState('POMODORO');
  const [timeLeft, setTimeLeft] = useState(MODES.POMODORO.duration);
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);

  // Daily aggregate stats
  const [dailyStats, setDailyStats] = useLocalStorage('rawdesk_time_stats_v3', () => ({
    totalFocusSeconds: 0,
    completedPomodoros: 0,
    lastDate: new Date().toISOString().slice(0, 10)
  }));

  // Saved Session Logs
  const [savedTimers, setSavedTimers] = useLocalStorage('rawdesk_saved_timers_v3', [
    {
      id: 'init-1',
      label: 'Deep Code Architecture',
      mode: '25m Focus',
      durationMinutes: 25,
      timestamp: '10:45 AM',
      details: 'Designed system schemas & component architecture.'
    }
  ]);

  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [sessionLabel, setSessionLabel] = useState('');
  const [sessionDetails, setSessionDetails] = useState('');
  const [lastFinishedDuration, setLastFinishedDuration] = useState(25);
  const [lastFinishedMode, setLastFinishedMode] = useState('25m Focus');

  const mode = MODES[currentModeKey];
  const isStopwatch = currentModeKey === 'STOPWATCH';

  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        if (isStopwatch) {
          setStopwatchSeconds((prev) => prev + 1);
          setDailyStats((prev) => ({
            ...prev,
            totalFocusSeconds: prev.totalFocusSeconds + 1
          }));
        } else {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              clearInterval(interval);
              setIsActive(false);
              playChime();
              
              const completedMins = Math.round(MODES[currentModeKey].duration / 60);
              setLastFinishedDuration(completedMins);
              setLastFinishedMode(MODES[currentModeKey].name);
              setSessionLabel(`${MODES[currentModeKey].name} Session`);
              setSessionDetails('');
              setShowSavePrompt(true);

              setDailyStats((s) => ({
                ...s,
                totalFocusSeconds: s.totalFocusSeconds + MODES[currentModeKey].duration,
                completedPomodoros: s.completedPomodoros + 1
              }));
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, isStopwatch, currentModeKey, setDailyStats]);

  const handleModeChange = (key) => {
    setCurrentModeKey(key);
    setIsActive(false);
    if (key === 'STOPWATCH') {
      setStopwatchSeconds(0);
    } else {
      setTimeLeft(MODES[key].duration);
    }
  };

  const handleReset = () => {
    setIsActive(false);
    if (isStopwatch) {
      setStopwatchSeconds(0);
    } else {
      setTimeLeft(mode.duration);
    }
  };

  const handleManualSave = () => {
    const elapsedSeconds = isStopwatch ? stopwatchSeconds : (mode.duration - timeLeft);
    const completedMins = Math.max(1, Math.round(elapsedSeconds / 60));
    setLastFinishedDuration(completedMins);
    setLastFinishedMode(mode.name);
    setSessionLabel(`${mode.name} Work`);
    setSessionDetails('');
    setShowSavePrompt(true);
  };

  const handleCommitSave = (e) => {
    e.preventDefault();
    const newEntry = {
      id: Date.now().toString(),
      label: sessionLabel.trim() || 'Focus Session',
      mode: lastFinishedMode,
      durationMinutes: lastFinishedDuration,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      details: sessionDetails.trim() || 'Completed sprint.'
    };

    setSavedTimers([newEntry, ...savedTimers]);
    setShowSavePrompt(false);
    setSessionLabel('');
    setSessionDetails('');
  };

  const handleDeleteSavedTimer = (id) => {
    setSavedTimers(savedTimers.filter((t) => t.id !== id));
  };

  const displayTime = isStopwatch ? formatTime(stopwatchSeconds) : formatTime(timeLeft);
  const totalDuration = mode.duration;
  const progressFraction = isStopwatch 
    ? ((stopwatchSeconds % 3600) / 3600)
    : ((totalDuration - timeLeft) / totalDuration);

  // SVG Circular Ring Math (Radius 66)
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = isStopwatch 
    ? 0 
    : circumference - (progressFraction * circumference);

  // Glowing Bead Coordinates at leading tip of arc
  const angle = progressFraction * 2 * Math.PI - Math.PI / 2;
  const beadX = 80 + radius * Math.cos(angle);
  const beadY = 80 + radius * Math.sin(angle);

  return (
    <div className="apple-card p-6 flex flex-col justify-between h-full relative transition-all">
      <div>
        {/* Header / Mode Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#0071e3] animate-pulse" />
            <h2 className="font-semibold text-slate-900 dark:text-white text-sm tracking-tight">
              Focus Timer
            </h2>
          </div>

          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-slate-600 dark:text-slate-300">
            {mode.badge}
          </span>
        </div>

        {/* Apple Segmented Mode Control */}
        <div className="flex items-center justify-between p-1 bg-black/[0.04] dark:bg-white/[0.06] rounded-full my-4 gap-1">
          {Object.entries(MODES).map(([key, val]) => (
            <button
              key={key}
              onClick={() => handleModeChange(key)}
              className={`flex-1 py-1.5 px-2 text-center text-xs font-medium rounded-full transition-all cursor-pointer ${
                currentModeKey === key
                  ? 'bg-white dark:bg-white/20 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {val.name}
            </button>
          ))}
        </div>

        {/* Apple Watch Style Activity Ring Timer Display */}
        <div className="py-6 px-4 text-center my-3 relative flex flex-col items-center justify-center rounded-2xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.06] dark:border-white/[0.08]">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 160 160">
              <defs>
                <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={mode.accent} />
                  <stop offset="100%" stopColor="#00c7be" />
                </linearGradient>
              </defs>
              {/* Background Track */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                className="stroke-black/[0.06] dark:stroke-white/10"
                strokeWidth="11"
                fill="transparent"
              />
              {/* Progress Ring */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke="url(#ringGrad)"
                strokeWidth="11"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-300 ease-out"
              />
            </svg>

            {/* Glowing Leading Bead */}
            {!isStopwatch && progressFraction > 0.02 && progressFraction < 0.98 && (
              <div
                className="absolute w-4 h-4 rounded-full bg-white shadow-[0_0_10px_#00c7be] pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${(beadX / 160) * 100}%`,
                  top: `${(beadY / 160) * 100}%`
                }}
              />
            )}

            {/* Centered Time Display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="text-4xl font-semibold tracking-tight font-mono text-slate-900 dark:text-white tabular-nums">
                {displayTime}
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                {isActive ? 'In Progress' : 'Paused'}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={() => setIsActive(!isActive)}
              className="px-6 py-2.5 rounded-full text-white text-xs font-semibold shadow-sm flex items-center gap-2 cursor-pointer transition-all active:scale-95"
              style={{ backgroundColor: mode.accent }}
            >
              {isActive ? <Pause size={14} className="stroke-[3]" /> : <Play size={14} className="stroke-[3] fill-current" />}
              <span>{isActive ? 'Pause' : 'Start'}</span>
            </button>

            <button
              onClick={handleReset}
              className="p-2.5 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200 cursor-pointer transition-all active:scale-95"
              title="Reset timer"
            >
              <RotateCcw size={14} />
            </button>

            <button
              onClick={handleManualSave}
              className="p-2.5 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200 cursor-pointer transition-all active:scale-95"
              title="Log completed session"
            >
              <BookmarkCheck size={14} />
            </button>
          </div>
        </div>

        {/* Aggregated Daily Stats Pills */}
        <div className="grid grid-cols-2 gap-2 my-4">
          <div className="p-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.06] dark:border-white/[0.08] text-center">
            <div className="text-[10px] uppercase font-semibold text-[#86868b] dark:text-[#a1a1a6] tracking-wider">
              Focus Time
            </div>
            <div className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
              {Math.round(dailyStats.totalFocusSeconds / 60)}m
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.06] dark:border-white/[0.08] text-center">
            <div className="text-[10px] uppercase font-semibold text-[#86868b] dark:text-[#a1a1a6] tracking-wider">
              Sessions
            </div>
            <div className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
              {dailyStats.completedPomodoros}
            </div>
          </div>
        </div>
      </div>

      {/* Logged Sessions List */}
      <div>
        <div className="flex items-center justify-between pb-2 mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>History</span>
          <span>{savedTimers.length} logged</span>
        </div>

        <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
          {savedTimers.slice(0, 4).map((entry) => (
            <div
              key={entry.id}
              className="p-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between group hover:border-[#0071e3]/30 transition-colors"
            >
              <div className="min-w-0 pr-2">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {entry.label}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {entry.durationMinutes}m • {entry.timestamp}
                </div>
              </div>
              <button
                onClick={() => handleDeleteSavedTimer(entry.id)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded-full text-slate-400 hover:text-red-500 transition-opacity cursor-pointer"
                title="Delete entry"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Save Session Drawer Modal */}
      {showSavePrompt && (
        <div className="absolute inset-0 bg-white/95 dark:bg-[#1c1c1e]/95 backdrop-blur-md rounded-2xl p-5 z-20 flex flex-col justify-between animate-in fade-in duration-200">
          <div>
            <div className="flex items-center gap-2 mb-3 text-slate-900 dark:text-white font-semibold text-sm">
              <CheckCircle2 size={16} className="text-[#34c759]" />
              <span>Save Focus Session</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Add a label for this {lastFinishedDuration}-minute session.
            </p>
            <input
              type="text"
              placeholder="Session title (e.g. Reading, Project Work)"
              value={sessionLabel}
              onChange={(e) => setSessionLabel(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-black/[0.08] dark:border-white/10 bg-black/[0.02] dark:bg-black/20 text-slate-900 dark:text-white mb-2 focus:outline-none focus:ring-2 focus:ring-[#0071e3]/30"
              autoFocus
            />
            <input
              type="text"
              placeholder="Notes (optional)"
              value={sessionDetails}
              onChange={(e) => setSessionDetails(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-black/[0.08] dark:border-white/10 bg-black/[0.02] dark:bg-black/20 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0071e3]/30"
            />
          </div>
          <div className="flex gap-2 justify-end pt-3">
            <button
              onClick={() => setShowSavePrompt(false)}
              className="px-3 py-1.5 text-xs text-slate-500 hover:text-black dark:hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleCommitSave}
              className="px-4 py-1.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              Save Session
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
