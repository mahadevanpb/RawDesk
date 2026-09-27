import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

const DAYS_OF_WEEK = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

export function CalendarWidget() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  return (
    <div className="brutal-card bg-white p-6 flex flex-col justify-between">
      {/* Calendar Header */}
      <div className="flex items-center justify-between pb-3 border-b-2 border-black">
        <div className="flex items-center gap-2 font-mono font-black text-sm tracking-wider uppercase">
          <span className="w-3 h-3 bg-[#ffe600] border border-black inline-block" />
          <span>{monthNames[month]} {year}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handlePrevMonth}
            className="skeuo-btn p-1 bg-white text-black text-xs"
          >
            <ChevronLeft size={16} className="stroke-[3]" />
          </button>
          <button
            onClick={handleNextMonth}
            className="skeuo-btn p-1 bg-white text-black text-xs"
          >
            <ChevronRight size={16} className="stroke-[3]" />
          </button>
        </div>
      </div>

      {/* Days Grid */}
      <div className="mt-4">
        <div className="grid grid-cols-7 gap-1 text-center mb-2 font-mono font-black text-[11px] text-black">
          {DAYS_OF_WEEK.map((day) => (
            <span key={day} className="py-1 bg-[#e5e5dc] border border-black">
              {day}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 font-mono">
          {Array.from({ length: firstDayIndex }).map((_, index) => (
            <div key={`empty-${index}`} className="h-8 md:h-9 bg-black/5 border border-dashed border-black/10" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, index) => {
            const dayNum = index + 1;
            const isToday = isCurrentMonth && today.getDate() === dayNum;
            const isSelected = selectedDay === dayNum;

            return (
              <button
                key={dayNum}
                onClick={() => setSelectedDay(dayNum)}
                className={`h-8 md:h-9 text-xs font-black border-2 border-black transition-all flex items-center justify-center relative ${
                  isToday
                    ? 'bg-[#ff5252] text-white shadow-[2px_2px_0px_#000] z-10'
                    : isSelected
                    ? 'bg-[#4deeea] text-black shadow-[2px_2px_0px_#000] z-10'
                    : 'bg-white hover:bg-[#ffe600] text-black'
                }`}
              >
                {dayNum}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="mt-4 pt-3 border-t-2 border-black flex items-center justify-between font-mono text-[11px] font-black uppercase text-black">
        <span>SEL: {monthNames[month].slice(0, 3)} {selectedDay}</span>
        <button
          onClick={() => {
            setCurrentDate(new Date());
            setSelectedDay(new Date().getDate());
          }}
          className="underline hover:bg-[#ffe600] px-1 border border-black"
        >
          SYNC TODAY
        </button>
      </div>
    </div>
  );
}
