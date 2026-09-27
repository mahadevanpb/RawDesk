import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Flame, CheckCircle2, BookmarkCheck, Trash2, Clock, Plus, Tag } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { playChime, formatTime, formatDurationHoursMins } from '../utils/timeUtils';
import confetti from 'canvas-confetti';

const MODES = {
  POMODORO: { name: '25M FOCUS', duration: 25 * 60, color: 'bg-[#ff5252]', badge: 'HIGH WORKLOAD' },
  SHORT_BREAK: { name: '05M REST', duration: 5 * 60, color: 'bg-[#4deeea]', badge: 'QUICK RECHARGE' },
  LONG_BREAK: { name: '15M RESET', duration: 15 * 60, color: 'bg-[#74ee15]', badge: 'FULL COOLING' },
  STOPWATCH: { name: 'FREE TRACK', duration: 0, color: 'bg-[#ffe600]', badge: 'UNBOUNDED' }
};

export function TimerWidget() {
  const [currentModeKey, setCurrentModeKey] = useState('POMODORO');
  const [timeLeft, setTimeLeft] = useState(MODES.POMODORO.duration);
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);

  // Daily aggregate stats
  const [dailyStats, setDailyStats] = useLocalStorage('rawdesk_time_stats', {
    totalFocusSeconds: 0,
    completedPomodoros: 0,
    lastDate: new Date().toISOString().slice(0, 10)
  });

  // Saved Session Logs (Completed Timers with Labels and Details)
  const [savedTimers, setSavedTimers] = useLocalStorage('rawdesk_saved_timers', [
    {
      id: 'init-1',
      label: 'Deep Code Architecture',
      mode: '25M FOCUS',
      durationMinutes: 25,
      timestamp: '10:45 AM',
      details: 'Designed system schemas & component architecture.'
    }
  ]);

  // Modal / Prompt State for Labeling completed timer
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [sessionLabel, setSessionLabel] = useState('');
  const [sessionDetails, setSessionDetails] = useState('');
  const [lastFinishedDuration, setLastFinishedDuration] = useState(25);
  const [lastFinishedMode, setLastFinishedMode] = useState('25M FOCUS');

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
              setSessionLabel(`${MODES[currentModeKey].name} Sprint`);
              setSessionDetails('');
              setShowSavePrompt(true);

              if (currentModeKey === 'POMODORO') {
                confetti({ particleCount: 75, spread: 70, origin: { y: 0.7 } });
                setDailyStats((stats) => ({
                  ...stats,
                  completedPomodoros: stats.completedPomodoros + 1,
                  totalFocusSeconds: stats.totalFocusSeconds + MODES.POMODORO.duration
                }));
              }
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, isStopwatch, currentModeKey]);

  const handleModeChange = (newModeKey) => {
    setIsActive(false);
    setCurrentModeKey(newModeKey);
    if (newModeKey === 'STOPWATCH') {
      setStopwatchSeconds(0);
    } else {
      setTimeLeft(MODES[newModeKey].duration);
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

  // Manual save for stopwatch or current timer
  const handleSaveCurrentSession = () => {
    const elapsedSecs = isStopwatch ? stopwatchSeconds : (mode.duration - timeLeft);
    const elapsedMins = Math.max(1, Math.round(elapsedSecs / 60));
    setLastFinishedDuration(elapsedMins);
    setLastFinishedMode(isStopwatch ? 'FREE TRACK' : mode.name);
    setSessionLabel(`${isStopwatch ? 'Free Track' : mode.name} Session`);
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
      details: sessionDetails.trim() || 'No additional log details provided.'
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
  const progressPercent = isStopwatch 
    ? 100 
    : ((totalDuration - timeLeft) / totalDuration) * 100;

  return (
    <div className="brutal-card bg-white p-6 flex flex-col justify-between">
      <div>
        {/* Top Control Bar */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-black inline-block animate-pulse" />
            <h2 className="font-black text-black font-mono text-sm tracking-wider uppercase">
              CHRONO_STATION v2
            </h2>
          </div>

          <span className="font-mono text-[10px] font-black bg-black text-white px-2 py-0.5 uppercase border border-black">
            {mode.badge}
          </span>
        </div>

        {/* Tactile Mode Push-Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-4">
          {Object.entries(MODES).map(([key, val]) => (
            <button
              key={key}
              onClick={() => handleModeChange(key)}
              className={`skeuo-btn py-1.5 px-2 text-center text-xs font-mono font-black ${
                currentModeKey === key
                  ? `${val.color} text-black translate-x-[2px] translate-y-[2px] shadow-[0px_0px_0px_#000]`
                  : 'bg-white text-black hover:bg-[#f4ebd9]'
              }`}
            >
              {val.name}
            </button>
          ))}
        </div>

        {/* Industrial Dial / Digital Block Display */}
        <div className="skeuo-inset bg-[#e5e5dc] p-6 text-center my-4 border-4 border-black relative overflow-hidden">
          {/* Progress bar gauge */}
          <div className="w-full bg-white h-3 border-2 border-black mb-4 overflow-hidden">
            <div
              className={`h-full ${mode.color} transition-all duration-300 border-r-2 border-black`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="font-mono font-black text-5xl md:text-6xl text-black tracking-widest drop-shadow-[2px_2px_0px_rgba(255,255,255,0.8)]">
            {displayTime}
          </div>

          <div className="mt-2 text-xs font-mono font-black tracking-widest text-black/60 uppercase">
            STATUS: {isActive ? 'TIMER TICKING...' : 'HALTED'}
          </div>
        </div>

        {/* Physical Action Buttons */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          <button
            onClick={() => setIsActive(!isActive)}
            className={`col-span-2 skeuo-btn py-3 text-sm font-black flex items-center justify-center gap-2 ${
              isActive
                ? 'bg-[#ffe600] text-black'
                : 'bg-[#ff5252] text-white'
            }`}
          >
            {isActive ? <Pause size={16} className="stroke-[3]" /> : <Play size={16} className="stroke-[3]" />}
            <span>{isActive ? 'HALT' : 'ENGAGE FOCUS'}</span>
          </button>

          <button
            onClick={handleSaveCurrentSession}
            title="Log and save current timer session"
            className="skeuo-btn bg-[#4deeea] py-3 text-xs font-mono font-black flex items-center justify-center gap-1 text-black"
          >
            <BookmarkCheck size={16} className="stroke-[3]" />
            <span>LOG</span>
          </button>

          <button
            onClick={handleReset}
            title="Reset Counter"
            className="skeuo-btn bg-white py-3 text-xs font-mono font-black flex items-center justify-center gap-1 text-black"
          >
            <RotateCcw size={16} className="stroke-[3]" />
            <span>RESET</span>
          </button>
        </div>
      </div>

      {/* Save Session Dialog / Inset Prompt */}
      {showSavePrompt && (
        <div className="mt-5 p-4 border-4 border-black bg-[#ffe600] brutal-card shadow-[4px_4px_0px_#000]">
          <div className="flex items-center justify-between pb-2 border-b-2 border-black">
            <span className="font-mono font-black text-xs uppercase">
              SAVE COMPLETED SPRINT // {lastFinishedDuration} MINS
            </span>
            <button
              onClick={() => setShowSavePrompt(false)}
              className="font-mono font-black text-xs hover:underline"
            >
              [DISMISS]
            </button>
          </div>

          <form onSubmit={handleCommitSave} className="mt-3 space-y-2 font-mono">
            <div>
              <label className="block text-[10px] font-black uppercase text-black">
                SESSION LABEL / PROJECT:
              </label>
              <input
                type="text"
                required
                value={sessionLabel}
                onChange={(e) => setSessionLabel(e.target.value)}
                placeholder="e.g., Auth Feature Refactor"
                className="w-full bg-white border-2 border-black p-1.5 text-xs font-black uppercase shadow-[2px_2px_0px_#000] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-black">
                DETAILS / WORK ACCOMPLISHED:
              </label>
              <textarea
                value={sessionDetails}
                rows={2}
                onChange={(e) => setSessionDetails(e.target.value)}
                placeholder="Key outcomes, blocker notes, or progress..."
                className="w-full bg-white border-2 border-black p-1.5 text-xs font-bold uppercase shadow-[2px_2px_0px_#000] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="skeuo-btn w-full bg-black text-white py-2 text-xs font-black tracking-wider uppercase"
            >
              COMMIT SESSION TO ARCHIVE
            </button>
          </form>
        </div>
      )}

      {/* Saved Completed Sessions Log */}
      <div className="mt-5 pt-4 border-t-2 border-black">
        <div className="flex items-center justify-between mb-2 font-mono">
          <span className="text-xs font-black uppercase flex items-center gap-1.5">
            <Tag size={13} className="stroke-[3]" />
            SAVED SESSIONS ARCHIVE ({savedTimers.length})
          </span>
          <span className="text-[10px] bg-black text-white px-1.5 py-0.5 uppercase">
            LOGGED SESSIONS
          </span>
        </div>

        <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
          {savedTimers.length === 0 ? (
            <div className="text-center py-4 font-mono text-[11px] text-black/50 border-2 border-dashed border-black/20">
              NO SESSIONS ARCHIVED YET. COMPLETE A TIMER TO LOG.
            </div>
          ) : (
            savedTimers.map((timer) => (
              <div
                key={timer.id}
                className="p-2.5 bg-[#fdfaf4] border-2 border-black shadow-[2px_2px_0px_#000] flex flex-col justify-between font-mono"
              >
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="truncate uppercase text-black">{timer.label}</span>
                  <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                    <span className="text-[10px] bg-[#4deeea] text-black px-1.5 border border-black">
                      {timer.durationMinutes}M
                    </span>
                    <button
                      onClick={() => handleDeleteSavedTimer(timer.id)}
                      className="text-black/60 hover:text-[#ff5252] p-0.5"
                      title="Purge session log"
                    >
                      <Trash2 size={12} className="stroke-[2.5]" />
                    </button>
                  </div>
                </div>

                {timer.details && (
                  <p className="text-[11px] text-black/80 font-medium mt-1 normal-case leading-snug">
                    {timer.details}
                  </p>
                )}

                <div className="flex items-center justify-between text-[9px] text-black/50 font-bold uppercase mt-1 pt-1 border-t border-black/10">
                  <span>{timer.mode}</span>
                  <span>{timer.timestamp}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Industrial Counters */}
      <div className="grid grid-cols-2 gap-3 pt-4 mt-4 border-t-2 border-black">
        <div className="skeuo-inset p-2.5 bg-white border-2 border-black">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase text-black/70">
            <Flame size={12} className="text-[#ff5252]" />
            <span>TOTAL FOCUS</span>
          </div>
          <div className="font-mono font-black text-base text-black mt-0.5">
            {formatDurationHoursMins(dailyStats.totalFocusSeconds)}
          </div>
        </div>

        <div className="skeuo-inset p-2.5 bg-white border-2 border-black">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase text-black/70">
            <CheckCircle2 size={12} className="text-[#4deeea]" />
            <span>SESSIONS DONE</span>
          </div>
          <div className="font-mono font-black text-base text-black mt-0.5">
            {dailyStats.completedPomodoros} CYCLES
          </div>
        </div>
      </div>
    </div>
  );
}
