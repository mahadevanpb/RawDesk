import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Zap,
  Clock,
  Camera,
  CheckSquare,
  Headphones,
  Calendar,
  LayoutGrid,
  Play,
  Pause,
  RefreshCw,
  Radio,
  Flame,
  ChevronDown,
  Image,
  Timer,
  ListChecks,
  Gauge,
  Layers,
  Shield,
  Monitor,
  Mouse,
  Eye,
  Target,
  Command,
  Crosshair,
  Box,
  Grid3x3,
} from 'lucide-react';

/* ─── Tiny scroll-reveal hook ─── */
function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.unobserve(el); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

/* ─── Reveal wrapper component ─── */
function Reveal({ children, className = '', delay = 0 }) {
  const [ref, visible] = useReveal(0.12);
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${className}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(32px)',
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ─── Marquee Ticker ─── */
function MarqueeTicker() {
  const items = [
    'ZERO CLOUD', 'LOCAL-FIRST', 'OFFLINE READY', 'NEO-BRUTALIST',
    'POMODORO ENGINE', 'AMBIENT AUDIO', 'PHOTO REEL', 'TASK MANIFEST',
    'KEYBOARD-FIRST', 'MULTI-THEME', 'ELECTRON READY', 'PRIVACY 100%',
  ];
  const doubled = [...items, ...items];
  return (
    <div className="w-full overflow-hidden border-y-4 border-black bg-[#ffe600] py-2.5 select-none">
      <div className="flex animate-marquee whitespace-nowrap">
        {doubled.map((item, i) => (
          <span key={i} className="mx-6 font-mono font-black text-sm tracking-wider text-black flex items-center gap-2">
            <span className="w-2 h-2 bg-black inline-block" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── Feature Card ─── */
function FeatureCard({ icon: Icon, title, desc, tag, tagColor, accentColor, delay = 0 }) {
  return (
    <Reveal delay={delay}>
      <div className="brutal-card bg-white p-6 flex flex-col justify-between h-full group hover:bg-[#fdfaf4]">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className={`p-2.5 border-3 border-black ${accentColor} shadow-[3px_3px_0px_#000]`}>
              <Icon size={24} className="stroke-[2.5]" />
            </div>
            <span className={`text-[10px] font-mono font-black px-2.5 py-1 border-2 border-black uppercase ${tagColor}`}>
              {tag}
            </span>
          </div>
          <h3 className="font-black text-xl uppercase tracking-tight text-black mt-3">
            {title}
          </h3>
          <p className="mt-2 text-sm font-sans text-black/70 leading-relaxed normal-case">
            {desc}
          </p>
        </div>
        <div className="mt-5 pt-3 border-t-2 border-black flex items-center justify-between">
          <span className="font-mono text-[10px] font-black uppercase text-black/50 tracking-wider">
            LEARN MORE
          </span>
          <ArrowRight size={16} className="text-black group-hover:translate-x-1 transition-transform stroke-[3]" />
        </div>
      </div>
    </Reveal>
  );
}

/* ─── Mini Dashboard Preview (Interactive) ─── */
function MiniDashboardPreview() {
  const [timerActive, setTimerActive] = useState(false);
  const [seconds, setSeconds] = useState(25 * 60);
  const [activePhoto, setActivePhoto] = useState(0);
  const [completedTasks, setCompletedTasks] = useState([1]);

  const photos = [
    'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
  ];

  const tasks = [
    { id: 1, text: 'SHIP LANDING PAGE', priority: 'CRITICAL' },
    { id: 2, text: 'REVIEW ARCHITECTURE', priority: 'STANDARD' },
    { id: 3, text: 'DEPLOY TO PROD', priority: 'HIGH' },
  ];

  useEffect(() => {
    if (!timerActive || seconds <= 0) return;
    const iv = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(iv);
  }, [timerActive, seconds]);

  const fmtTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="brutal-card bg-white p-4 sm:p-5 border-4 border-black shadow-[8px_8px_0px_#000]">
      {/* Mock title bar */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-black">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-[#ff5252] border-2 border-black inline-block" />
          <span className="w-3 h-3 bg-[#ffe600] border-2 border-black inline-block" />
          <span className="w-3 h-3 bg-[#74ee15] border-2 border-black inline-block" />
          <span className="font-mono font-black text-[10px] tracking-widest ml-2 uppercase text-black/60">
            RAWDESK // LIVE PREVIEW
          </span>
        </div>
        <span className="font-mono text-[10px] font-black bg-black text-[#ffe600] px-2 py-0.5 border border-black">
          INTERACTIVE
        </span>
      </div>

      {/* Mini bento grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Photo widget mini */}
        <div className="border-3 border-black bg-[#fdfaf4] p-2.5 shadow-[3px_3px_0px_#000]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono font-black text-[9px] tracking-wider flex items-center gap-1 uppercase">
              <span className="w-2 h-2 bg-[#ff5252] border border-black inline-block" />
              REEL // {activePhoto + 1} OF {photos.length}
            </span>
            <button
              onClick={() => setActivePhoto((p) => (p + 1) % photos.length)}
              className="skeuo-btn p-1 bg-[#4deeea] text-black text-[10px]"
            >
              <RefreshCw size={10} className="stroke-[3]" />
            </button>
          </div>
          <div className="border-3 border-black bg-black aspect-[4/3] overflow-hidden">
            <img
              src={photos[activePhoto]}
              alt="Preview"
              className="w-full h-full object-cover grayscale contrast-125 hover:grayscale-0 transition-all duration-300"
            />
          </div>
          <div className="mt-1.5 text-[8px] font-mono font-black text-black/50 uppercase">
            CUSTOM VISUAL FEED
          </div>
        </div>

        {/* Timer mini */}
        <div className="border-3 border-black bg-[#fdfaf4] p-2.5 shadow-[3px_3px_0px_#000]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono font-black text-[9px] tracking-wider flex items-center gap-1 uppercase">
              <span className="w-2 h-2 bg-black inline-block animate-pulse" />
              CHRONO
            </span>
            <span className="text-[8px] font-mono font-black bg-black text-white px-1.5 py-0.5">
              {timerActive ? 'ACTIVE' : 'READY'}
            </span>
          </div>
          <div className="skeuo-inset bg-[#e5e5dc] p-3 text-center border-3 border-black">
            <div className="font-mono font-black text-2xl sm:text-3xl text-black tracking-widest">
              {fmtTime(seconds)}
            </div>
            <div className="text-[8px] font-mono font-black text-black/50 mt-1 uppercase">
              {timerActive ? 'TIMER TICKING...' : 'HALTED'}
            </div>
          </div>
          <button
            onClick={() => setTimerActive(!timerActive)}
            className={`mt-2 w-full skeuo-btn py-1.5 text-[10px] font-mono font-black flex items-center justify-center gap-1 ${
              timerActive ? 'bg-[#ffe600] text-black' : 'bg-[#ff5252] text-white'
            }`}
          >
            {timerActive ? <Pause size={10} className="stroke-[3]" /> : <Play size={10} className="stroke-[3]" />}
            {timerActive ? 'HALT' : 'ENGAGE'}
          </button>
        </div>

        {/* Tasks mini */}
        <div className="border-3 border-black bg-[#fdfaf4] p-2.5 shadow-[3px_3px_0px_#000]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono font-black text-[9px] tracking-wider flex items-center gap-1 uppercase">
              <span className="w-2 h-2 bg-[#74ee15] border border-black inline-block" />
              TASKS
            </span>
            <span className="text-[8px] font-mono font-black bg-black text-white px-1.5 py-0.5">
              {completedTasks.length}/{tasks.length}
            </span>
          </div>
          <div className="space-y-1.5">
            {tasks.map((task) => {
              const done = completedTasks.includes(task.id);
              return (
                <div
                  key={task.id}
                  onClick={() =>
                    setCompletedTasks((prev) =>
                      prev.includes(task.id) ? prev.filter((t) => t !== task.id) : [...prev, task.id]
                    )
                  }
                  className={`p-1.5 border-2 border-black flex items-center gap-2 cursor-pointer text-[9px] font-mono font-black transition-all ${
                    done ? 'bg-[#e5e5dc] text-black/40 line-through' : 'bg-white shadow-[2px_2px_0px_#000]'
                  }`}
                >
                  <CheckSquare size={10} className={`stroke-[3] ${done ? 'text-black/40' : 'text-black'}`} />
                  <span className="truncate flex-1">{task.text}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Stats Counter ─── */
function StatBlock({ value, label, icon: Icon }) {
  return (
    <div className="skeuo-inset bg-white p-4 border-3 border-black text-center">
      <Icon size={20} className="mx-auto mb-2 text-black stroke-[3]" />
      <div className="font-mono font-black text-2xl sm:text-3xl text-black">{value}</div>
      <div className="font-mono text-[10px] font-black uppercase text-black/50 tracking-wider mt-1">{label}</div>
    </div>
  );
}


/* ═══════════════════════════════════════════════════════ */
/*  MAIN LANDING PAGE COMPONENT                           */
/* ═══════════════════════════════════════════════════════ */

export function LandingPage({ onLaunchDashboard }) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const iv = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="min-h-screen bg-[#f4ebd9] text-black font-sans selection:bg-black selection:text-[#ffe600] overflow-x-hidden">

      {/* ─── NAV BAR ─── */}
      <nav className="sticky top-0 z-50 bg-[#f4ebd9] border-b-4 border-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-3">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#ffe600] flex items-center justify-center border-3 border-black shadow-[3px_3px_0px_#000]">
                <svg width="24" height="24" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M26 22 H50 C60 22 66 27 66 36 C66 43 59 48 50 48 H38 V78 H26 V22 Z M38 32 V38 H49 C52 38 54 37 54 35 C54 33 52 32 49 32 H38 Z" fill="#000000" />
                  <polygon points="46,46 66,46 53,61 70,61 44,80 51,65 38,65" fill="#ff5252" stroke="#000000" stroke-width="2.5" />
                </svg>
              </div>
              <div>
                <span className="font-black text-lg tracking-tight uppercase">RawDesk</span>
                <span className="ml-2 font-mono text-[10px] font-black bg-[#ffe600] text-black px-1.5 py-0.5 border-2 border-black">
                  V2.0
                </span>
              </div>
            </div>

            {/* Nav links */}
            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="font-mono text-xs font-black uppercase tracking-wider hover:underline decoration-[3px] underline-offset-4">
                Features
              </a>
              <a href="#preview" className="font-mono text-xs font-black uppercase tracking-wider hover:underline decoration-[3px] underline-offset-4">
                Live Preview
              </a>
              <a href="#specs" className="font-mono text-xs font-black uppercase tracking-wider hover:underline decoration-[3px] underline-offset-4">
                Architecture
              </a>
              <a href="/brand-toolkit.html" target="_blank" rel="noopener noreferrer" className="font-mono text-xs font-black uppercase tracking-wider bg-[#ffe600] text-black px-2 py-0.5 border-2 border-black shadow-[2px_2px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-transform">
                Brand Toolkit [PDF]
              </a>
            </div>

            {/* CTA */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-1.5 font-mono text-[10px] font-black bg-black text-[#ffe600] px-2.5 py-1 border-2 border-black">
                <Radio size={10} className="animate-pulse" />
                <span>{formattedTime}</span>
              </div>
              <button
                onClick={onLaunchDashboard}
                className="skeuo-btn bg-[#ff5252] text-white px-4 py-2 text-xs font-mono font-black flex items-center gap-2 cursor-pointer"
              >
                <span>LAUNCH</span>
                <ArrowRight size={14} className="stroke-[3]" />
              </button>
            </div>
          </div>
        </div>
      </nav>


      {/* ─── HERO SECTION ─── */}
      <section className="relative pt-12 sm:pt-20 pb-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col items-center text-center">
            {/* Status pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 border-3 border-black bg-white shadow-[4px_4px_0px_#000] mb-8">
              <span className="w-2.5 h-2.5 bg-[#74ee15] border-2 border-black inline-block animate-pulse" />
              <span className="font-mono text-[11px] font-black tracking-wider uppercase">
                Personal Command Center • Zero Cloud • Pure Focus
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tighter leading-[0.9] text-black max-w-5xl">
              Your goals.{' '}
              <span className="bg-[#ffe600] px-2 border-4 border-black shadow-[4px_4px_0px_#000] inline-block -rotate-1">
                Your controls.
              </span>{' '}
              <span className="block mt-2">One dashboard.</span>
            </h1>

            <p className="mt-8 text-base sm:text-lg text-black/70 max-w-2xl font-sans leading-relaxed normal-case">
              A distraction-free, offline-first personal dashboard built for creators, coders, and thinkers.
              Photo goals, precision timers, task management, and all your essential tools — sealed in bold, tactile brutalism.
            </p>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={onLaunchDashboard}
                className="skeuo-btn bg-black text-[#ffe600] px-8 py-4 text-sm font-mono font-black flex items-center gap-3 cursor-pointer group"
              >
                <Zap size={18} className="fill-[#ffe600] group-hover:animate-spin" />
                <span>LAUNCH DASHBOARD</span>
                <ArrowRight size={18} className="stroke-[3] group-hover:translate-x-1 transition-transform" />
              </button>

              <a
                href="#preview"
                className="skeuo-btn bg-white text-black px-6 py-4 text-sm font-mono font-black flex items-center gap-2 cursor-pointer"
              >
                <Eye size={16} className="stroke-[3]" />
                <span>SEE IT IN ACTION</span>
                <ChevronDown size={16} className="stroke-[3]" />
              </a>
            </div>
          </div>
        </Reveal>

        {/* Scroll indicator */}
        <div className="flex justify-center mt-12 animate-bounce">
          <ChevronDown size={24} className="text-black/40 stroke-[3]" />
        </div>
      </section>


      {/* ─── MARQUEE TICKER ─── */}
      <MarqueeTicker />


      {/* ─── KEY FEATURES (THE FOUR PILLARS) ─── */}
      <section id="features" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <Reveal>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 border-3 border-black bg-[#4deeea] shadow-[3px_3px_0px_#000] mb-4">
              <Grid3x3 size={14} className="stroke-[3]" />
              <span className="font-mono text-[11px] font-black uppercase tracking-wider">Core Systems</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight mt-3">
              Everything You Need.
              <br />
              <span className="bg-black text-[#ffe600] px-2">Nothing You Don't.</span>
            </h2>
          </div>
        </Reveal>

        {/* Feature cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <FeatureCard
            icon={Camera}
            title="Photo Widget — Keep Your Goals Visible"
            desc="Pin your vision board, dream destinations, or motivational imagery right on your dashboard. Cycle through your curated photo reel, load images from local folders, and keep what drives you always in front of your eyes. Grayscale-to-color hover effects make each glance a moment of inspiration."
            tag="VISION BOARD"
            tagColor="bg-[#ff5252] text-white"
            accentColor="bg-[#ff5252] text-white"
            delay={0}
          />

          <FeatureCard
            icon={Timer}
            title="Time Tracking & Task Management"
            desc="A full Pomodoro chrono-station with 25m sprints, 5m breaks, and deep 50m sessions. Track your focus hours, log completed sessions with labels and notes, and manage your task manifest with priority tags. Every second of your productive life, measured and archived."
            tag="PRODUCTIVITY"
            tagColor="bg-[#ffe600] text-black"
            accentColor="bg-[#ffe600] text-black"
            delay={100}
          />

          <FeatureCard
            icon={Gauge}
            title="All Essential Controls, Front & Center"
            desc="No buried settings. No nested menus. Calendar widget, ambient audio player, app shortcuts launchpad, and configuration wizard — every control surface is immediately accessible. Tactile skeuomorphic buttons that respond to your clicks like real hardware switches."
            tag="COMMAND CENTER"
            tagColor="bg-[#4deeea] text-black"
            accentColor="bg-[#4deeea] text-black"
            delay={200}
          />

          <FeatureCard
            icon={Crosshair}
            title="Control Everything From One Place"
            desc="Launch your favorite apps, manage your daily tasks, track time, play ambient sounds, browse your calendar, and cycle through inspiration photos — all without leaving your dashboard. One unified command station replaces a dozen scattered browser tabs."
            tag="UNIFIED HUB"
            tagColor="bg-[#74ee15] text-black"
            accentColor="bg-[#74ee15] text-black"
            delay={300}
          />
        </div>
      </section>


      {/* ─── MARQUEE 2 ─── */}
      <div className="w-full overflow-hidden border-y-4 border-black bg-black py-2.5 select-none">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...Array(2)].flatMap((_, j) =>
            ['PHOTO REEL', 'POMODORO TIMER', 'TASK MANIFEST', 'AUDIO ENGINE', 'APP LAUNCHPAD', 'CALENDAR', 'CONFIG WIZARD', 'MULTI-THEME'].map((item, i) => (
              <span key={`${j}-${i}`} className="mx-6 font-mono font-black text-sm tracking-wider text-[#ffe600] flex items-center gap-2">
                <Zap size={12} className="fill-[#ffe600]" />
                {item}
              </span>
            ))
          )}
        </div>
      </div>


      {/* ─── INTERACTIVE PREVIEW ─── */}
      <section id="preview" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 border-3 border-black bg-[#ff5252] text-white shadow-[3px_3px_0px_#000] mb-4">
              <Mouse size={14} className="stroke-[3]" />
              <span className="font-mono text-[11px] font-black uppercase tracking-wider">Try It Live</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight mt-3">
              Touch. Click. Feel.
            </h2>
            <p className="mt-3 text-base text-black/70 max-w-xl mx-auto normal-case">
              This isn't a screenshot — every widget below is fully interactive. Go ahead, start the timer, complete a task, cycle the photos.
            </p>
          </div>
        </Reveal>

        <Reveal delay={200}>
          <MiniDashboardPreview />
        </Reveal>

        {/* Action CTA below preview */}
        <Reveal delay={400}>
          <div className="mt-8 text-center">
            <button
              onClick={onLaunchDashboard}
              className="skeuo-btn bg-[#ffe600] text-black px-8 py-4 text-sm font-mono font-black inline-flex items-center gap-3 cursor-pointer group"
            >
              <span>WANT THE FULL EXPERIENCE?</span>
              <ArrowRight size={18} className="stroke-[3] group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </Reveal>
      </section>


      {/* ─── STATS / ARCHITECTURE ─── */}
      <section id="specs" className="py-16 bg-black text-[#ffe600]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 border-3 border-[#ffe600] bg-[#ffe600] text-black shadow-[3px_3px_0px_#ffe600] mb-4">
                <Box size={14} className="stroke-[3]" />
                <span className="font-mono text-[11px] font-black uppercase tracking-wider">Under The Hood</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight mt-3 text-white">
                Engineered For{' '}
                <span className="text-[#ffe600]">Reliability.</span>
              </h2>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="border-3 border-[#ffe600] bg-black/50 p-5 text-center">
                <div className="font-mono font-black text-3xl text-[#ffe600]">React 19</div>
                <div className="text-xs font-mono font-black text-white/60 mt-1 uppercase">Concurrent Engine</div>
              </div>
              <div className="border-3 border-[#ffe600] bg-black/50 p-5 text-center">
                <div className="font-mono font-black text-3xl text-[#ffe600]">Vite 5</div>
                <div className="text-xs font-mono font-black text-white/60 mt-1 uppercase">Sub-second HMR</div>
              </div>
              <div className="border-3 border-[#ffe600] bg-black/50 p-5 text-center">
                <div className="font-mono font-black text-3xl text-[#ffe600]">Electron</div>
                <div className="text-xs font-mono font-black text-white/60 mt-1 uppercase">Portable Desktop</div>
              </div>
              <div className="border-3 border-[#ffe600] bg-black/50 p-5 text-center">
                <div className="font-mono font-black text-3xl text-[#ffe600]">0 KB</div>
                <div className="text-xs font-mono font-black text-white/60 mt-1 uppercase">Cloud Dependency</div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={400}>
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="border-3 border-white/20 p-5 flex items-start gap-3">
                <Shield size={20} className="text-[#4deeea] stroke-[3] flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-black text-sm uppercase text-white">Zero Cloud. Zero Tracking.</h4>
                  <p className="text-xs text-white/50 mt-1 normal-case leading-relaxed">
                    All data stays in your browser's local storage or local filesystem. No accounts, no sync, no telemetry.
                  </p>
                </div>
              </div>
              <div className="border-3 border-white/20 p-5 flex items-start gap-3">
                <Monitor size={20} className="text-[#74ee15] stroke-[3] flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-black text-sm uppercase text-white">Web + Desktop</h4>
                  <p className="text-xs text-white/50 mt-1 normal-case leading-relaxed">
                    Run it in any browser or as a standalone Electron portable binary. Works on a USB drive, fully offline.
                  </p>
                </div>
              </div>
              <div className="border-3 border-white/20 p-5 flex items-start gap-3">
                <Layers size={20} className="text-[#ff5252] stroke-[3] flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-black text-sm uppercase text-white">4 Aesthetic Themes</h4>
                  <p className="text-xs text-white/50 mt-1 normal-case leading-relaxed">
                    Brutal Industrial, Cyberpunk Neon, Toxic Lab, and CAD Blueprint. Switch with one click.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>


      {/* ─── FINAL CTA BLOCK ─── */}
      <section className="py-16 sm:py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <Reveal>
          <div className="brutal-card bg-[#ffe600] p-8 sm:p-14 border-4 border-black shadow-[8px_8px_0px_#000] relative overflow-hidden">
            {/* Decorative corner blocks */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-black" />
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-[#ff5252] border-t-4 border-r-4 border-black" />

            <div className="relative z-10">
              <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-black leading-[0.95]">
                Ready to take
                <br />
                <span className="bg-black text-[#ffe600] px-2 inline-block mt-2">command?</span>
              </h2>

              <p className="mt-6 text-base text-black/70 max-w-lg mx-auto normal-case">
                Eliminate cognitive clutter. Replace a dozen tabs with one brutally focused command station.
                Start your next deep work session now.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={onLaunchDashboard}
                  className="skeuo-btn bg-black text-[#ffe600] px-8 py-4 text-sm font-mono font-black flex items-center gap-3 cursor-pointer group"
                >
                  <Flame size={18} className="fill-[#ff5252] text-[#ff5252] group-hover:animate-bounce" />
                  <span>LAUNCH RAWDESK NOW</span>
                  <ArrowRight size={18} className="stroke-[3] group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>


      {/* ─── FOOTER ─── */}
      <footer className="border-t-4 border-black py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black flex items-center justify-center border-2 border-black">
              <Zap size={14} className="text-[#ffe600] fill-[#ffe600]" />
            </div>
            <div className="flex items-center gap-2">
              <Radio size={12} className="text-black animate-pulse stroke-[3]" />
              <span className="font-mono text-xs font-black uppercase tracking-wider">
                RawDesk // Neo-Brutalist Dashboard
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 font-mono text-[10px] font-black uppercase text-black/50">
            <span>Offline First</span>
            <span className="w-1.5 h-1.5 bg-black/30 inline-block" />
            <span>No Telemetry</span>
            <span className="w-1.5 h-1.5 bg-black/30 inline-block" />
            <span>100% Local</span>
            <span className="w-1.5 h-1.5 bg-black/30 inline-block" />
            <span>© 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
