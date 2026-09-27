import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { PhotoWidget } from './components/PhotoWidget';
import { TimerWidget } from './components/TimerWidget';
import { AudioPlayerWidget } from './components/AudioPlayerWidget';
import { TodoWidget } from './components/TodoWidget';
import { CalendarWidget } from './components/CalendarWidget';
import { AppShortcutsWidget } from './components/AppShortcutsWidget';
import { WidgetMatrixModal } from './components/WidgetMatrixModal';
import { Palette, Radio, LayoutGrid, Minus, Square, Copy, X } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';

const THEMES = [
  { id: 'manila', name: 'BRUTAL INDUSTRIAL', bg: 'bg-[#f4ebd9]', text: 'text-black' },
  { id: 'cyber', name: 'CYBERPUNK NEON', bg: 'bg-[#0f0e17]', text: 'text-white' },
  { id: 'toxic', name: 'TOXIC LAB', bg: 'bg-[#1b2a1e]', text: 'text-[#74ee15]' },
  { id: 'blueprint', name: 'CAD BLUEPRINT', bg: 'bg-[#0f2b5c]', text: 'text-white' }
];

const DEFAULT_IMAGES = [
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
];

const DEFAULT_WIDGETS = [
  { id: 'shortcuts', title: 'COMMAND LAUNCHPAD', description: 'Quick access to Notion, Figma, Antigravity, Claude, etc.', visible: true },
  { id: 'todo', title: 'TASK MANIFEST', description: 'Priority directives checklist with inline editing', visible: true },
  { id: 'timer', title: 'CHRONO FOCUS TIMER', description: 'Pomodoro timer, stopwatch, and industrial alarms', visible: true },
  { id: 'audio', title: 'AUDIO PLAYER & NOISE', description: 'Lo-fi beats, ambient noise generator & system media controls', visible: true },
  { id: 'photo', title: 'PHOTO REEL FRAME', description: 'Curated gallery & local photo directory stream', visible: true },
  { id: 'calendar', title: 'DESK CALENDAR', description: 'Monthly matrix, week focus & day countdown', visible: true },
];

export function App() {
  const [dashboardConfig, setDashboardConfig] = useLocalStorage('rawdesk_user_config', {
    name: 'COMMANDER',
    nickname: 'ALPHA',
    images: DEFAULT_IMAGES
  });

  const [widgets, setWidgets] = useLocalStorage('rawdesk_widgets_layout', DEFAULT_WIDGETS);
  const [currentTheme, setCurrentTheme] = useLocalStorage('rawdesk_theme', 'manila');
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showWidgetMatrix, setShowWidgetMatrix] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  const activeTheme = THEMES.find((t) => t.id === currentTheme) || THEMES[0];

  const handleSaveWidgets = (updatedWidgets) => {
    setWidgets(updatedWidgets);
  };

  useEffect(() => {
    if (window.desktopAPI?.isWindowMaximized) {
      window.desktopAPI.isWindowMaximized().then(setIsMaximized);
    }
    if (window.desktopAPI?.onMaximizedState) {
      const unsub = window.desktopAPI.onMaximizedState((maximized) => {
        setIsMaximized(maximized);
      });
      return unsub;
    }
  }, []);

  const handleMinimize = () => {
    if (window.desktopAPI?.minimizeWindow) window.desktopAPI.minimizeWindow();
  };

  const handleMaximizeToggle = async () => {
    if (window.desktopAPI?.maximizeToggleWindow) {
      const max = await window.desktopAPI.maximizeToggleWindow();
      setIsMaximized(max);
    }
  };

  const handleClose = () => {
    if (window.desktopAPI?.closeWindow) window.desktopAPI.closeWindow();
  };

  return (
    <div className={`min-h-screen ${activeTheme.bg} transition-colors duration-200 selection:bg-black selection:text-[#ffe600] font-sans pb-12`}>
      {/* Integrated Neo-Brutalist System Window Bar */}
      <div className="w-full bg-black text-[#ffe600] border-b-4 border-black px-4 py-2 flex items-center justify-between app-titlebar-drag shadow-[0_4px_0_rgba(0,0,0,0.25)] sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-5 h-5 bg-[#ffe600] flex items-center justify-center border border-black shadow-[1.5px_1.5px_0px_#000] flex-shrink-0">
            <svg width="14" height="14" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M26 22 H50 C60 22 66 27 66 36 C66 43 59 48 50 48 H38 V78 H26 V22 Z M38 32 V38 H49 C52 38 54 37 54 35 C54 33 52 32 49 32 H38 Z" fill="#000000" />
              <polygon points="46,46 66,46 53,61 70,61 44,80 51,65 38,65" fill="#ff5252" stroke="#000000" stroke-width="2.5" />
            </svg>
          </div>
          <span className="font-mono font-black text-xs tracking-widest uppercase">
            RAWDESK // INDUSTRIAL DESKTOP OS V2.0
          </span>
          <span className="hidden md:inline-block font-mono text-[10px] text-white/50 tracking-wider">
            [SYS_BUILD // WIN64_STANDALONE]
          </span>
        </div>

        <div className="flex items-center gap-3 app-titlebar-nodrag">
          {/* Quick ID Badge */}
          <div className="hidden sm:flex items-center bg-white border-2 border-black shadow-[2px_2px_0px_#000] px-2 py-0.5">
            <span className="font-mono text-[10px] font-black mr-1 uppercase text-black/60">ID:</span>
            <span className="font-mono font-black text-[11px] uppercase text-black">
              {dashboardConfig.nickname?.trim() || 'OPERATOR'}
            </span>
          </div>

          {/* Window Control Buttons (Minimize, Maximize/Restore, Close) */}
          <div className="flex items-center gap-1.5 pl-2 border-l border-white/20">
            <button
              onClick={handleMinimize}
              title="Minimize to Taskbar"
              className="p-1.5 bg-white text-black hover:bg-[#ffe600] border-2 border-black shadow-[2px_2px_0px_#ffe600] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer font-black"
            >
              <Minus size={13} className="stroke-[3.5]" />
            </button>

            <button
              onClick={handleMaximizeToggle}
              title={isMaximized ? "Restore Window" : "Maximize Window"}
              className="p-1.5 bg-white text-black hover:bg-[#4deeea] border-2 border-black shadow-[2px_2px_0px_#4deeea] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer font-black"
            >
              {isMaximized ? (
                <Copy size={13} className="stroke-[3.5]" />
              ) : (
                <Square size={13} className="stroke-[3.5]" />
              )}
            </button>

            <button
              onClick={handleClose}
              title="Close Application"
              className="p-1.5 bg-[#ff5252] text-white hover:bg-red-600 border-2 border-black shadow-[2px_2px_0px_#ff5252] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer font-black"
            >
              <X size={13} className="stroke-[3.5]" />
            </button>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 flex flex-col min-h-[calc(100vh-48px)] justify-between">
        <div>
          {/* Subheader Actions Bar: Widget Matrix & Theme Selector */}
          <div className="flex flex-wrap items-center justify-between pb-4 gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono font-black text-xs uppercase bg-white text-black px-2.5 py-1 border-2 border-black shadow-[2px_2px_0px_#000]">
                STATUS: STATION ONLINE
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Manage Widgets Button */}
              <button
                onClick={() => setShowWidgetMatrix(true)}
                className="skeuo-btn flex items-center gap-1.5 text-xs bg-[#4deeea] text-black px-3.5 py-1.5 cursor-pointer font-black"
                title="Arrange & Toggle Widgets"
              >
                <LayoutGrid size={14} className="stroke-[3]" />
                <span>WIDGET MATRIX</span>
              </button>

              {/* Palette Switcher */}
              <div className="relative">
                <button
                  onClick={() => setShowThemePicker(!showThemePicker)}
                  className="skeuo-btn flex items-center gap-1.5 text-xs bg-white text-black px-3 py-1.5"
                >
                  <Palette size={14} className="stroke-[3]" />
                  <span>COLOR MATRIX</span>
                </button>

                {showThemePicker && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border-4 border-black shadow-[6px_6px_0px_#000] p-2 z-50">
                    <div className="text-[10px] font-mono font-black text-black uppercase mb-1.5 px-1 border-b border-black">
                      SELECT SCHEME
                    </div>
                    {THEMES.map((theme) => (
                      <button
                        key={theme.id}
                        onClick={() => {
                          setCurrentTheme(theme.id);
                          setShowThemePicker(false);
                        }}
                        className={`w-full text-left font-mono font-black text-xs px-2 py-1.5 transition-all flex items-center justify-between border-2 my-1 ${
                          currentTheme === theme.id
                            ? 'bg-black text-white border-black'
                            : 'bg-white text-black border-transparent hover:border-black'
                        }`}
                      >
                        {theme.name}
                        {currentTheme === theme.id && <span>✔</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Display Header */}
          <Header
            userName={dashboardConfig.name}
            nickname={dashboardConfig.nickname}
          />

          {/* Dynamic Bento Grid of User-Ordered Active Widgets */}
          {(() => {
            const activeWidgets = widgets.filter((w) => w.visible);

            const renderWidgetComponent = (widgetId) => {
              switch (widgetId) {
                case 'shortcuts':
                  return <AppShortcutsWidget key="shortcuts" />;
                case 'todo':
                  return <TodoWidget key="todo" />;
                case 'timer':
                  return <TimerWidget key="timer" />;
                case 'audio':
                  return <AudioPlayerWidget key="audio" />;
                case 'photo':
                  return (
                    <PhotoWidget
                      key="photo"
                      images={dashboardConfig.images}
                      onFolderSelected={(newImages) => {
                        setDashboardConfig({
                          ...dashboardConfig,
                          images: newImages.slice(0, 10)
                        });
                      }}
                    />
                  );
                case 'calendar':
                  return <CalendarWidget key="calendar" />;
                default:
                  return null;
              }
            };

            if (activeWidgets.length === 0) {
              return (
                <div className="mt-12 p-8 border-4 border-dashed border-black text-center bg-white">
                  <div className="text-sm font-mono font-black uppercase text-black">
                    ALL WIDGETS ARE CURRENTLY DEACTIVATED
                  </div>
                  <button
                    onClick={() => setShowWidgetMatrix(true)}
                    className="skeuo-btn mt-4 bg-[#ffe600] text-black px-4 py-2 font-mono font-black text-xs"
                  >
                    CONFIGURE & ENABLE WIDGETS
                  </button>
                </div>
              );
            }

            // Distribute visible widgets evenly across up to 3 columns
            const colCount = Math.min(3, Math.max(1, activeWidgets.length));
            const columns = Array.from({ length: colCount }, () => []);
            activeWidgets.forEach((w, idx) => {
              columns[idx % colCount].push(w);
            });

            return (
              <main className={`mt-8 grid grid-cols-1 md:grid-cols-2 ${colCount === 3 ? 'lg:grid-cols-3' : ''} gap-8 items-start`}>
                {columns.map((col, colIdx) => (
                  <div key={colIdx} className="flex flex-col gap-8">
                    {col.map((w) => renderWidgetComponent(w.id))}
                  </div>
                ))}
              </main>
            );
          })()}
        </div>

        {/* Heavy Mechanical Footer */}
        <footer className="mt-16 pt-4 border-t-4 border-black flex flex-col sm:flex-row items-center justify-between text-xs font-mono font-black uppercase text-black gap-2">
          <div className="flex items-center gap-2">
            <Radio size={14} className="stroke-[3] animate-pulse" />
            <span>AUDIO RUNNING • LOCAL STATE PERSISTED • ZERO CLOUD</span>
          </div>
          <div className="bg-black text-[#ffe600] px-2 py-0.5 border border-black shadow-[2px_2px_0px_#000]">
            STATUS: 100% OPERATIONAL
          </div>
        </footer>
      </div>

      {/* Widget Matrix Reordering & Visibility Modal */}
      <WidgetMatrixModal
        isOpen={showWidgetMatrix}
        onClose={() => setShowWidgetMatrix(false)}
        widgetConfig={widgets}
        onSaveWidgets={handleSaveWidgets}
      />
    </div>
  );
}

export default App;
