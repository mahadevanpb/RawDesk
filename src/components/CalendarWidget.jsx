import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarWidget = React.memo(function CalendarWidget() {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());
  const [events, setEvents] = useLocalStorage('rawdesk_calendar_events', () => {
    const today = new Date();
    return {
      [`${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`]: [
        { id: '1', title: 'Product Review & Demo', time: '10:00 AM' },
        { id: '2', title: 'Team Sync & Retrospective', time: '2:30 PM' }
      ]
    };
  });
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventTime, setNewEventTime] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    const nextDate = new Date(year, month - 1, 1);
    const maxDays = new Date(nextDate.getFullYear(), nextDate.getMonth() + 1, 0).getDate();
    if (selectedDay > maxDays) setSelectedDay(maxDays);
    setCurrentDate(nextDate);
  };

  const handleNextMonth = () => {
    const nextDate = new Date(year, month + 1, 1);
    const maxDays = new Date(nextDate.getFullYear(), nextDate.getMonth() + 1, 0).getDate();
    if (selectedDay > maxDays) setSelectedDay(maxDays);
    setCurrentDate(nextDate);
  };

  const [today] = useState(() => new Date());
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  // Selected date key: "YYYY-M-D"
  const selectedDateKey = `${year}-${month + 1}-${selectedDay}`;
  const dayEvents = events[selectedDateKey] || [];

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    const newEvent = {
      id: Date.now().toString(),
      title: newEventTitle.trim(),
      time: newEventTime.trim() || 'All Day'
    };

    setEvents({
      ...events,
      [selectedDateKey]: [...dayEvents, newEvent]
    });

    setNewEventTitle('');
    setNewEventTime('');
  };

  const handleDeleteEvent = (id) => {
    const updated = dayEvents.filter((ev) => ev.id !== id);
    setEvents({
      ...events,
      [selectedDateKey]: updated
    });
  };

  return (
    <div className="apple-card p-6 flex flex-col justify-between h-full transition-all">
      <div>
        {/* Calendar Header */}
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08] mb-3">
          <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-sm tracking-tight">
            <CalendarIcon size={16} className="text-[#0071e3]" />
            <span>
              {monthNames[month]} {year}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevMonth}
              className="p-1 rounded-full text-slate-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 rounded-full text-slate-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {DAYS_OF_WEEK.map((day) => (
            <div key={day} className="text-[11px] font-medium text-slate-400 dark:text-slate-500 py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Days Matrix */}
        <div className="grid grid-cols-7 gap-1 text-center mb-4">
          {Array.from({ length: firstDayIndex }).map((_, i) => (
            <div key={`empty-${i}`} className="h-8" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const isToday = isCurrentMonth && today.getDate() === dayNum;
            const isSelected = selectedDay === dayNum;
            const cellKey = `${year}-${month + 1}-${dayNum}`;
            const hasEvents = events[cellKey] && events[cellKey].length > 0;

            return (
              <button
                key={dayNum}
                onClick={() => setSelectedDay(dayNum)}
                className={`h-8 w-8 mx-auto rounded-full text-xs font-medium flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                  isToday
                    ? 'bg-[#ff3b30] text-white font-bold shadow-xs'
                    : isSelected
                    ? 'bg-[#0071e3] text-white font-semibold shadow-xs'
                    : 'text-slate-800 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                <span>{dayNum}</span>
                {hasEvents && !isToday && !isSelected && (
                  <span className="w-1 h-1 rounded-full bg-[#0071e3] absolute bottom-1" />
                )}
                {hasEvents && (isToday || isSelected) && (
                  <span className="w-1 h-1 rounded-full bg-white absolute bottom-1" />
                )}
              </button>
            );
          })}
        </div>

        {/* Events Section for Selected Date */}
        <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-900 dark:text-white">
              Events for {monthNames[month].slice(0, 3)} {selectedDay}
            </span>
            <span className="text-[10px] text-[#86868b] dark:text-[#a1a1a6]">
              {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          {/* Event Listing */}
          <div className="space-y-1.5 flex-1 max-h-[380px] overflow-y-auto mb-3 pr-1">
            {dayEvents.length === 0 ? (
              <div className="text-[11px] text-[#86868b] dark:text-[#a1a1a6] italic py-1">
                No events scheduled for this day.
              </div>
            ) : (
              dayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="px-2.5 py-1.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.04] flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0071e3] flex-shrink-0" />
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                      {ev.title}
                    </span>
                    {ev.time && (
                      <span className="text-[10px] font-mono text-[#86868b] dark:text-[#a1a1a6] flex-shrink-0">
                        {ev.time}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteEvent(ev.id)}
                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-400 hover:text-red-500 transition-opacity cursor-pointer"
                    title="Delete event"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Quick Add Event Form */}
          <form onSubmit={handleAddEvent} className="flex items-center gap-1.5">
            <input
              type="text"
              placeholder="Add event note..."
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              className="flex-1 px-2.5 py-1 text-xs bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#0071e3] text-slate-900 dark:text-white placeholder-[#86868b]"
            />
            <input
              type="text"
              placeholder="Time (optional)"
              value={newEventTime}
              onChange={(e) => setNewEventTime(e.target.value)}
              className="w-24 px-2 py-1 text-xs bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#0071e3] text-slate-900 dark:text-white placeholder-[#86868b]"
            />
            <button
              type="submit"
              className="p-1 rounded-xl bg-[#0071e3] text-white hover:bg-[#0077ed] transition-colors cursor-pointer flex-shrink-0"
              title="Add event"
            >
              <Plus size={14} />
            </button>
          </form>
        </div>
      </div>

      {/* Footer Info */}
      <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between text-[11px] text-[#86868b] dark:text-[#a1a1a6] mt-2">
        <span>
          Today: {today.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
        <button
          onClick={() => {
            setCurrentDate(new Date());
            setSelectedDay(new Date().getDate());
          }}
          className="text-[#0071e3] dark:text-[#0a84ff] font-medium hover:underline cursor-pointer"
        >
          Jump to Today
        </button>
      </div>
    </div>
  );
});
