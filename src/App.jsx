import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { PhotoWidget } from './components/PhotoWidget';
import { TimerWidget } from './components/TimerWidget';
import { AudioPlayerWidget } from './components/AudioPlayerWidget';
import { TodoWidget } from './components/TodoWidget';
import { CalendarWidget } from './components/CalendarWidget';
import { AppShortcutsWidget } from './components/AppShortcutsWidget';
import { NotesWidget } from './components/NotesWidget';
import { WidgetMatrixModal } from './components/WidgetMatrixModal';
import { ConfigWizardModal } from './components/ConfigWizardModal';
import { SpecDrawingModal } from './components/SpecDrawingModal';
import {
  Palette,
  LayoutGrid,
  ChevronDown,
  Check,
  Minimize2,
  Sliders,
  Expand,
  Move,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Smartphone,
  Maximize2,
  Plus,
  X,
  Sparkles,
  Grid3X3,
  ArrowLeftRight,
  Compass
} from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';

const THEMES = [
  {
    id: 'cupertino',
    name: 'Light',
    bg: 'bg-[#f5f5f7]',
    text: 'text-[#1d1d1f]',
    isDark: false,
    cardBg: 'bg-white/80',
    border: 'border-black/[0.06]',
    subtext: 'text-[#86868b]'
  },
  {
    id: 'space',
    name: 'Dark',
    bg: 'bg-[#000000]',
    text: 'text-[#f5f5f7]',
    isDark: true,
    cardBg: 'bg-[#1c1c1e]/80',
    border: 'border-white/[0.08]',
    subtext: 'text-[#86868b]'
  },
  {
    id: 'sequoia',
    name: 'Midnight',
    bg: 'bg-[#080d1a]',
    text: 'text-[#f5f5f7]',
    isDark: true,
    cardBg: 'bg-[#10182b]/80',
    border: 'border-white/[0.08]',
    subtext: 'text-[#7e8c9f]'
  },
  {
    id: 'titanium',
    name: 'Titanium',
    bg: 'bg-[#18181a]',
    text: 'text-[#f5f5f7]',
    isDark: true,
    cardBg: 'bg-[#222225]/80',
    border: 'border-white/[0.08]',
    subtext: 'text-[#9c9ca3]'
  }
];

const DEFAULT_IMAGES = [
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=75',
  'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=75',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=75',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=75',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=75'
];

const DEFAULT_WIDGETS = [
  { id: 'shortcuts', title: 'Apps', description: 'Quick access to your daily tools', visible: true, colSpan: 2, rowSpan: 1 },
  { id: 'notes', title: 'Notes', description: 'Quick notes, sketches & image attachments', visible: true, colSpan: 2, rowSpan: 1 },
  { id: 'todo', title: 'Tasks', description: 'To-do list and reminders', visible: true, colSpan: 2, rowSpan: 1 },
  { id: 'timer', title: 'Focus Timer', description: 'Pomodoro timer and stopwatch', visible: true, colSpan: 1, rowSpan: 1 },
  { id: 'audio', title: 'Music & Sounds', description: 'Windows system audio & ambient focus sounds', visible: true, colSpan: 1, rowSpan: 1 },
  { id: 'photo', title: 'Photos', description: 'Slideshow memories and wallpapers', visible: true, colSpan: 2, rowSpan: 1 },
  { id: 'calendar', title: 'Calendar', description: 'Monthly schedule and date events', visible: true, colSpan: 2, rowSpan: 1 }
];

// Android Standard Homescreen Widget Dimension Presets
const ANDROID_PRESETS = [
  { id: '1x1', label: '1×1', col: 1, row: 1, title: 'Compact Icon / Mini Pill' },
  { id: '2x1', label: '2×1', col: 2, row: 1, title: 'Horizontal Banner Bar' },
  { id: '2x2', label: '2×2', col: 2, row: 2, title: 'Standard Square Widget' },
  { id: '3x2', label: '3×2', col: 3, row: 2, title: 'Wide Medium Widget' },
  { id: '4x1', label: '4×1', col: 4, row: 1, title: 'Full Banner Strip' },
  { id: '4x2', label: '4×2', col: 4, row: 2, title: 'Large Landscape Widget' },
  { id: '4x3', label: '4×3', col: 4, row: 3, title: 'Executive Tall Widget' },
  { id: 'full', label: 'Full', col: 99, row: 2, title: 'Full Width Widget' }
];

// Android Homescreen Grid & Elastic Packing Algorithm:
// When autoFill is true: balances and expands deficits so rows are flush with zero vacant space.
// When autoFill is false (Native Android Homescreen mode): widgets stay exactly at their assigned dimensions.
function calculateAutoFittedSpans(activeWidgets, totalCols = 4, autoFill = false) {
  if (!activeWidgets.length) return [];
  if (!autoFill) {
    return activeWidgets.map((w) => ({
      ...w,
      effectiveSpan: Math.max(1, Math.min(totalCols, w.colSpan || 2))
    }));
  }

  const rows = [];
  let currentRow = [];
  let currentSum = 0;

  for (const w of activeWidgets) {
    const prefSpan = Math.max(1, Math.min(totalCols, w.colSpan || 2));
    if (currentSum + prefSpan <= totalCols) {
      currentRow.push({ ...w, effectiveSpan: prefSpan });
      currentSum += prefSpan;
    } else {
      if (currentRow.length > 0) {
        rows.push({ items: currentRow, sum: currentSum });
      }
      currentRow = [{ ...w, effectiveSpan: prefSpan }];
      currentSum = prefSpan;
    }
  }
  if (currentRow.length > 0) {
    rows.push({ items: currentRow, sum: currentSum });
  }

  // Evenly balance and distribute any deficit in each row so sum === totalCols
  const result = [];
  for (const row of rows) {
    let deficit = totalCols - row.sum;
    const items = row.items.map((i) => ({ ...i }));
    if (deficit > 0) {
      while (deficit > 0) {
        let minIdx = 0;
        let minSpan = items[0].effectiveSpan;
        for (let i = 1; i < items.length; i++) {
          if (items[i].effectiveSpan < minSpan) {
            minSpan = items[i].effectiveSpan;
            minIdx = i;
          }
        }
        items[minIdx].effectiveSpan += 1;
        deficit -= 1;
      }
    }
    result.push(...items);
  }
  return result;
}

export function App() {
  const [dashboardConfig, setDashboardConfig] = useLocalStorage('rawdesk_user_config', {
    name: 'Alex Rivera',
    nickname: 'Focus',
    images: DEFAULT_IMAGES
  });

  const [widgets, setWidgets] = useLocalStorage('rawdesk_widgets_layout', () => {
    try {
      const stored = window.localStorage.getItem('rawdesk_widgets_layout');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasNotes = parsed.some((w) => w.id === 'notes');
          let updated = parsed.map((w) => ({
            ...w,
            colSpan: w.colSpan || (w.id === 'timer' || w.id === 'audio' ? 1 : 2),
            rowSpan: w.rowSpan || 1
          }));
          if (!hasNotes) {
            updated = [
              updated[0],
              { id: 'notes', title: 'Notes', description: 'Quick notes, sketches & image attachments', visible: true, colSpan: 2, rowSpan: 1 },
              ...updated.slice(1)
            ];
          }
          return updated;
        }
      }
    } catch {}
    return DEFAULT_WIDGETS;
  });
  const [columnsCount, setColumnsCount] = useLocalStorage('rawdesk_columns_count', 4);
  const [currentTheme, setCurrentTheme] = useLocalStorage('rawdesk_theme', 'cupertino');
  const [autoFillGaps, setAutoFillGaps] = useLocalStorage('rawdesk_auto_fill_gaps', false);
  const [layoutMode, setLayoutMode] = useLocalStorage('rawdesk_layout_view', 'grid'); // 'grid' | 'line'
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedWidgetId, setSelectedWidgetId] = useState(null); // Active widget focused for Android resize
  const [resizingInfo, setResizingInfo] = useState(null); // { widgetId, handleType }

  // Drag & drop state for Android homescreen reordering
  const [draggedWidgetId, setDraggedWidgetId] = useState(null);
  const [dragOverWidgetId, setDragOverWidgetId] = useState(null);
  const longPressTimerRef = useRef(null);
  const headerRetractTimerRef = useRef(null);
  const lineScrollRef = useRef(null);

  const handleHeaderMouseEnter = () => {
    if (headerRetractTimerRef.current) {
      clearTimeout(headerRetractTimerRef.current);
      headerRetractTimerRef.current = null;
    }
    setIsHeaderHovered(true);
  };

  const handleHeaderMouseLeave = () => {
    if (showThemePicker) return;
    if (headerRetractTimerRef.current) {
      clearTimeout(headerRetractTimerRef.current);
    }
    // Header stays visible for at least 0.5s (550ms) on mouse exit
    headerRetractTimerRef.current = setTimeout(() => {
      setIsHeaderHovered(false);
      headerRetractTimerRef.current = null;
    }, 550);
  };

  useEffect(() => {
    return () => {
      if (headerRetractTimerRef.current) {
        clearTimeout(headerRetractTimerRef.current);
      }
    };
  }, []);

  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showWidgetMatrix, setShowWidgetMatrix] = useState(false);
  const [showConfigWizard, setShowConfigWizard] = useState(false);
  const [showSpecDrawing, setShowSpecDrawing] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  const activeTheme = THEMES.find((t) => t.id === currentTheme) || THEMES[0];


  const handleSaveWidgets = (updatedWidgets) => {
    setWidgets(updatedWidgets);
  };

  useEffect(() => {
    if (window.desktopAPI?.isWindowMaximized) {
      window.desktopAPI.isWindowMaximized().then(setIsMaximized);
    }
    if (window.desktopAPI?.isFullScreen) {
      window.desktopAPI.isFullScreen().then(setIsFullScreen);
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

  const handleToggleFullScreen = async () => {
    if (window.desktopAPI?.setFullScreen) {
      const res = await window.desktopAPI.setFullScreen(!isFullScreen);
      setIsFullScreen(res);
    } else {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
        setIsFullScreen(true);
      } else {
        document.exitFullscreen().catch(() => {});
        setIsFullScreen(false);
      }
    }
  };

  // Drag and Drop Handlers for Free-Move in Grid
  const handleDragStart = (e, widgetId) => {
    setDraggedWidgetId(widgetId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', widgetId);
  };

  const handleDragOver = (e, widgetId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverWidgetId !== widgetId) {
      setDragOverWidgetId(widgetId);
    }
  };

  const handleDragLeave = (e, widgetId) => {
    if (dragOverWidgetId === widgetId) {
      setDragOverWidgetId(null);
    }
  };

  // Move dragged widget to exact index/position
  const handleDropToWidget = (e, targetWidgetId) => {
    e.preventDefault();
    setDragOverWidgetId(null);
    if (!draggedWidgetId || draggedWidgetId === targetWidgetId) return;

    const fromIndex = widgets.findIndex((w) => w.id === draggedWidgetId);
    const toIndex = widgets.findIndex((w) => w.id === targetWidgetId);
    if (fromIndex === -1 || toIndex === -1) return;

    const next = [...widgets];
    const [removed] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, removed);
    setWidgets(next);
    setDraggedWidgetId(null);
  };

  const handleDragEnd = () => {
    setDraggedWidgetId(null);
    setDragOverWidgetId(null);
  };

  // Relocate widget in grid
  const handleNudgePosition = (widgetId, direction) => {
    const index = widgets.findIndex((w) => w.id === widgetId);
    if (index === -1) return;

    let targetIndex = index;
    if (direction === 'start') targetIndex = 0;
    else if (direction === 'end') targetIndex = widgets.length - 1;
    else if (direction === 'left') targetIndex = index - 1;
    else if (direction === 'right') targetIndex = index + 1;

    if (targetIndex < 0 || targetIndex >= widgets.length || targetIndex === index) return;

    const next = [...widgets];
    const [removed] = next.splice(index, 1);
    next.splice(targetIndex, 0, removed);
    setWidgets(next);
  };

  // Update size (colSpan & rowSpan) with Android bounds checking
  const handleUpdateSize = (widgetId, colSpan, rowSpan) => {
    const next = widgets.map((w) => {
      if (w.id === widgetId) {
        let finalCol = colSpan;
        if (colSpan === 99) finalCol = columnsCount;
        else if (colSpan !== undefined) finalCol = Math.max(1, Math.min(columnsCount, colSpan));
        else finalCol = w.colSpan || 2;

        const finalRow = rowSpan !== undefined ? Math.max(1, Math.min(3, rowSpan)) : w.rowSpan || 1;

        return {
          ...w,
          colSpan: finalCol,
          rowSpan: finalRow
        };
      }
      return w;
    });
    setWidgets(next);
  };

  // Android Interactive Drag-to-Resize on Edge and Corner Handles
  const handleStartResize = (e, widgetId, handleType, curCol, curRow) => {
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const initialCol = curCol;
    const initialRow = curRow;

    setResizingInfo({ widgetId, handleType });

    const handleMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      // Sensitive stepped thresholding (~75px per col, ~85px per row)
      const colStep = Math.round(deltaX / 75);
      const rowStep = Math.round(deltaY / 85);

      let targetCol = initialCol;
      let targetRow = initialRow;

      if (handleType === 'right' || handleType === 'corner') {
        targetCol = Math.max(1, Math.min(columnsCount, initialCol + colStep));
      } else if (handleType === 'left') {
        targetCol = Math.max(1, Math.min(columnsCount, initialCol - colStep));
      }

      if (handleType === 'bottom' || handleType === 'corner') {
        targetRow = Math.max(1, Math.min(3, initialRow + rowStep));
      } else if (handleType === 'top') {
        targetRow = Math.max(1, Math.min(3, initialRow - rowStep));
      }

      handleUpdateSize(widgetId, targetCol, targetRow);
    };

    const handleMouseUp = () => {
      setResizingInfo(null);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Android Homescreen Long-Press Detection (Hold for 420ms to trigger edit mode)
  const handleMouseDownLongPress = (e) => {
    if (isEditMode) return;
    if (e.button !== 0) return;
    if (e.target.closest('button, input, textarea, select, a, [role="button"]')) return;

    longPressTimerRef.current = setTimeout(() => {
      setIsEditMode(true);
    }, 420);
  };

  const handleClearLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const userFirstName = dashboardConfig.name ? dashboardConfig.name.trim().split(' ')[0] : 'Profile';

  return (
    <div
      className={`min-h-screen ${activeTheme.bg} ${activeTheme.text} ${
        activeTheme.isDark ? 'dark' : ''
      } transition-colors duration-300 font-sans selection:bg-[#0071e3] selection:text-white relative`}
    >
      {/* 
        Hover-Only Top Header Trigger & Bar:
        Ultra-smooth slide transition with 0.5s+ stay duration on mouse leave
      */}
      <div
        className="fixed top-0 left-0 right-0 z-50 pointer-events-auto"
        onMouseEnter={handleHeaderMouseEnter}
        onMouseLeave={handleHeaderMouseLeave}
      >
        {/* Generous hover trigger notch area visible when retracted */}
        <div className="w-full h-4 sm:h-5 flex items-center justify-center cursor-pointer group/notch">
          <div
            className={`h-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isHeaderHovered
                ? 'opacity-0 scale-75 w-8'
                : 'opacity-50 group-hover/notch:opacity-100 w-16 group-hover/notch:w-24 bg-black/25 dark:bg-white/30 group-hover/notch:bg-[#0071e3] shadow-xs'
            }`}
            title="Hover to reveal header & controls (stays open for 0.5s)"
          />
        </div>

        {/* Floating App Header that slides down ultra-smoothly with Apple cubic-bezier easing */}
        <header
          className={`w-full backdrop-blur-2xl bg-white/92 dark:bg-[#18181b]/92 border-b border-black/[0.06] dark:border-white/[0.08] px-4 py-2.5 flex items-center justify-between app-titlebar-drag shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] transform will-change-transform ${
            isHeaderHovered
              ? 'translate-y-0 opacity-100 pointer-events-auto'
              : '-translate-y-full opacity-0 pointer-events-none'
          }`}
        >
          {/* Left: Window Controls & App Title */}
          <div className="flex items-center gap-2 app-titlebar-nodrag">
            <button
              onClick={handleClose}
              title="Close"
              className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e] hover:brightness-90 flex items-center justify-center transition-all group cursor-pointer"
            >
              <span className="opacity-0 group-hover:opacity-100 text-[8px] font-bold text-[#4d0000] leading-none select-none">
                ×
              </span>
            </button>
            <button
              onClick={handleMinimize}
              title="Minimize"
              className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123] hover:brightness-90 flex items-center justify-center transition-all group cursor-pointer"
            >
              <span className="opacity-0 group-hover:opacity-100 text-[8px] font-bold text-[#5c3e00] leading-none select-none">
                –
              </span>
            </button>
            <button
              onClick={handleMaximizeToggle}
              title={isMaximized ? 'Restore Window' : 'Zoom Window'}
              className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29] hover:brightness-90 flex items-center justify-center transition-all group cursor-pointer"
            >
              <span className="opacity-0 group-hover:opacity-100 text-[8px] font-bold text-[#084e12] leading-none select-none">
                +
              </span>
            </button>

            <div className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.1] mx-2" />

            {/* Simple Clean App Title */}
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-tight">
                Desk
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#0071e3]/10 dark:bg-[#0a84ff]/20 text-[#0071e3] dark:text-[#0a84ff]">
                Dashboard
              </span>
            </div>
          </div>

          {/* Right Toolbar Controls */}
          <div className="flex items-center gap-2 app-titlebar-nodrag">
            {/* Straight Line vs Grid Layout Toggle Button */}
            <button
              onClick={() => setLayoutMode(layoutMode === 'grid' ? 'line' : 'grid')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full transition-all cursor-pointer text-xs font-medium shadow-xs ${
                layoutMode === 'line'
                  ? 'bg-[#0071e3] text-white shadow-md'
                  : 'bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-[#1d1d1f] dark:text-[#f5f5f7]'
              }`}
              title={layoutMode === 'line' ? 'Switch to Multi-Column Grid' : 'Align all widgets on a single straight horizontal line'}
            >
              <ArrowLeftRight size={13} strokeWidth={2.2} />
              <span className="hidden sm:inline">
                {layoutMode === 'line' ? 'Grid Layout' : 'Straight Line'}
              </span>
            </button>

            {/* Free Move / Edit Grid Mode Button */}
            <button
              onClick={() => setIsEditMode(!isEditMode)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full transition-all cursor-pointer text-xs font-medium shadow-xs ${
                isEditMode
                  ? 'bg-[#0071e3] text-white shadow-md ring-2 ring-[#0071e3]/40'
                  : 'bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-[#1d1d1f] dark:text-[#f5f5f7]'
              }`}
              title="Toggle Free Move & Resize Mode"
            >
              <Move size={13} strokeWidth={2.2} />
              <span className="hidden sm:inline">
                {isEditMode ? 'Done Moving' : 'Free Move'}
              </span>
            </button>

            {/* Fullscreen Button onto one screen */}
            <button
              onClick={handleToggleFullScreen}
              title={isFullScreen ? 'Exit Full Screen' : 'Enter Full Screen'}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] transition-colors cursor-pointer text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7]"
            >
              {isFullScreen ? (
                <Minimize2 size={13} strokeWidth={2.2} />
              ) : (
                <Expand size={13} strokeWidth={2.2} />
              )}
              <span className="hidden sm:inline">
                {isFullScreen ? 'Exit Fullscreen' : 'Fullscreen'}
              </span>
            </button>

            {/* User Profile Pill */}
            <button
              onClick={() => setShowConfigWizard(true)}
              title="Account & Settings"
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] transition-colors cursor-pointer text-xs font-medium"
            >
              <span className="w-2 h-2 rounded-full bg-[#34c759]" />
              <span className="text-[#1d1d1f] dark:text-[#f5f5f7]">{userFirstName}</span>
            </button>

            {/* Customize Layout & Slider Button */}
            <button
              onClick={() => setShowWidgetMatrix(!showWidgetMatrix)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors cursor-pointer text-xs font-medium ${
                showWidgetMatrix
                  ? 'bg-[#0071e3] text-white shadow-xs'
                  : 'bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-[#1d1d1f] dark:text-[#f5f5f7]'
              }`}
              title="Customize Dashboard Layout & Column Slider"
            >
              <Sliders size={13} strokeWidth={2.2} />
              <span className="hidden sm:inline">Customize</span>
            </button>

            {/* Spec Drawing Modal Button */}
            <button
              onClick={() => setShowSpecDrawing(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] transition-colors cursor-pointer text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7]"
              title="View Architecture Specs & Dimensional Drawing"
            >
              <Compass size={13} strokeWidth={2.2} />
              <span className="hidden md:inline">Spec Sheet</span>
            </button>

            {/* Theme Picker */}
            <div className="relative">
              <button
                onClick={() => setShowThemePicker(!showThemePicker)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] transition-colors cursor-pointer text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7]"
                title="Theme"
              >
                <Palette size={13} strokeWidth={2.2} />
                <ChevronDown size={12} strokeWidth={2} />
              </button>

              {showThemePicker && (
                <div className="absolute right-0 mt-2 w-40 bg-white/95 dark:bg-[#1e1e20]/95 backdrop-blur-2xl rounded-2xl border border-black/10 dark:border-white/10 shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="text-[10px] font-semibold text-[#86868b] dark:text-[#a1a1a6] px-2.5 py-1 uppercase tracking-wider">
                    Theme
                  </div>
                  {THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => {
                        setCurrentTheme(theme.id);
                        setShowThemePicker(false);
                      }}
                      className={`w-full text-left text-xs font-medium px-2.5 py-1.5 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                        currentTheme === theme.id
                          ? 'bg-[#0071e3] text-white shadow-xs'
                          : 'text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-black/5 dark:hover:bg-white/10'
                      }`}
                    >
                      <span>{theme.name}</span>
                      {currentTheme === theme.id && <Check size={13} strokeWidth={2.5} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>
      </div>

      {/* Android Homescreen Edit Mode Floating Toolbar */}
      {isEditMode && (
        <div className="sticky top-4 z-40 max-w-4xl mx-auto px-4 py-2.5 rounded-2xl bg-white/95 dark:bg-[#1c1c1e]/95 backdrop-blur-3xl border border-[#0071e3]/40 shadow-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#0071e3] text-white flex items-center justify-center shadow-xs">
              <Smartphone size={15} strokeWidth={2.5} />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <span>Android Homescreen Edit</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#0071e3]/15 text-[#0071e3] dark:text-[#0a84ff] font-bold">
                  Live Resizing Active
                </span>
              </div>
              <p className="text-[11px] text-[#86868b] dark:text-[#a1a1a6] hidden sm:block">
                Drag circular handles to scale • Click size pills • Drag cards to rearrange
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* View Layout Toggle: Straight Line vs Grid */}
            <button
              onClick={() => setLayoutMode(layoutMode === 'grid' ? 'line' : 'grid')}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                layoutMode === 'line'
                  ? 'bg-[#0071e3] text-white font-semibold shadow-xs'
                  : 'bg-black/[0.04] dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={layoutMode === 'line' ? 'Switch back to Launcher Grid' : 'Align all widgets in a single straight horizontal row'}
            >
              <ArrowLeftRight size={12} strokeWidth={2.5} />
              <span>{layoutMode === 'line' ? 'Straight Line: ON' : 'Straight Line'}</span>
            </button>

            {/* Grid Density Selector (2, 3, 4, 5, 6 Columns) */}
            <div className="flex items-center gap-1 bg-black/[0.04] dark:bg-white/[0.06] p-1 rounded-xl text-[11px]">
              <span className="text-[10px] text-[#86868b] px-1 font-mono hidden md:inline">Grid:</span>
              {[2, 3, 4, 5, 6].map((cols) => (
                <button
                  key={cols}
                  onClick={() => setColumnsCount(cols)}
                  className={`px-2 py-0.5 rounded-lg font-mono font-medium text-[11px] transition-all cursor-pointer ${
                    columnsCount === cols
                      ? 'bg-[#0071e3] text-white font-bold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title={`${cols} Columns Launcher Grid`}
                >
                  {cols}C
                </button>
              ))}
            </div>

            {/* Auto-Fit Gaps Toggle */}
            <button
              onClick={() => setAutoFillGaps(!autoFillGaps)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                autoFillGaps
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-semibold'
                  : 'bg-black/[0.04] dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={autoFillGaps ? 'Auto-Fit is expanding rows flush' : 'Exact Android grid dimensions'}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${autoFillGaps ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              <span>{autoFillGaps ? 'Auto-Fit: On' : 'Auto-Fit: Off'}</span>
            </button>

            {/* Add Widget Catalog Button */}
            <button
              onClick={() => setShowWidgetMatrix(true)}
              className="px-2.5 py-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] dark:hover:bg-white/[0.1] text-slate-800 dark:text-slate-200 text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1"
              title="Add or restore widgets from catalog"
            >
              <Plus size={12} strokeWidth={2.5} className="text-[#0071e3]" />
              <span className="hidden sm:inline">Add Widget</span>
            </button>

            {/* Done Button */}
            <button
              onClick={() => {
                setIsEditMode(false);
                setSelectedWidgetId(null);
              }}
              className="px-4 py-1.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer flex items-center gap-1"
            >
              <Check size={12} strokeWidth={3} />
              <span>Done</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Dashboard Container - Real estate maximized with NO footer */}
      <div
        onMouseDown={handleMouseDownLongPress}
        onMouseUp={handleClearLongPress}
        onMouseLeave={handleClearLongPress}
        className={`w-full max-w-[1840px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 flex flex-col transition-all ${
          isEditMode ? 'android-homescreen-grid' : ''
        }`}
      >
        {/* Main Hero Header */}
        <Header userName={dashboardConfig.name} _nickname={dashboardConfig.nickname} />

        {/* Dynamic Bento CSS Grid with Android Sizing & Rearrangement */}
        {(() => {
          const activeWidgets = widgets.filter((w) => w.visible);

          const renderWidgetComponent = (widgetId, wData, effSpan) => {
            switch (widgetId) {
              case 'shortcuts':
                return <AppShortcutsWidget key="shortcuts" colSpan={effSpan} rowSpan={wData.rowSpan || 1} />;
              case 'notes':
                return <NotesWidget key="notes" colSpan={effSpan} rowSpan={wData.rowSpan || 1} />;
              case 'todo':
                return <TodoWidget key="todo" colSpan={effSpan} rowSpan={wData.rowSpan || 1} />;
              case 'timer':
                return <TimerWidget key="timer" colSpan={effSpan} rowSpan={wData.rowSpan || 1} />;
              case 'audio':
                return <AudioPlayerWidget key="audio" colSpan={effSpan} rowSpan={wData.rowSpan || 1} />;
              case 'photo':
                return (
                  <PhotoWidget
                    key="photo"
                    colSpan={effSpan}
                    rowSpan={wData.rowSpan || 1}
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
                return <CalendarWidget key="calendar" colSpan={effSpan} rowSpan={wData.rowSpan || 1} />;
              default:
                return null;
            }
          };

          if (activeWidgets.length === 0) {
            return (
              <div className="mt-12 p-12 apple-card text-center max-w-lg mx-auto">
                <div className="w-12 h-12 rounded-2xl bg-black/5 dark:bg-white/10 flex items-center justify-center mx-auto mb-3 text-[#86868b]">
                  <LayoutGrid size={24} strokeWidth={2} />
                </div>
                <h3 className="text-base font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] mb-1">
                  No Widgets on Homescreen
                </h3>
                <p className="text-xs text-[#86868b] dark:text-[#a1a1a6] mb-5">
                  Tap below to add widgets to your Android-style homescreen.
                </p>
                <button
                  onClick={() => setShowWidgetMatrix(true)}
                  className="px-5 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium shadow-sm transition-all cursor-pointer"
                >
                  Open Widget Catalog
                </button>
              </div>
            );
          }

          if (layoutMode === 'line') {
            return (
              <div className="relative mt-6 group/shelf">
                {/* Scroll Left Button */}
                <button
                  onClick={() => lineScrollRef.current?.scrollBy({ left: -460, behavior: 'smooth' })}
                  className="absolute -left-3 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white/95 dark:bg-[#1e1e20]/95 backdrop-blur-md shadow-2xl border border-black/10 dark:border-white/10 flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer text-slate-800 dark:text-slate-100"
                  title="Scroll Left"
                >
                  <ChevronLeft size={22} strokeWidth={2.5} />
                </button>

                {/* Scroll Right Button */}
                <button
                  onClick={() => lineScrollRef.current?.scrollBy({ left: 460, behavior: 'smooth' })}
                  className="absolute -right-3 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white/95 dark:bg-[#1e1e20]/95 backdrop-blur-md shadow-2xl border border-black/10 dark:border-white/10 flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer text-slate-800 dark:text-slate-100"
                  title="Scroll Right"
                >
                  <ChevronRight size={22} strokeWidth={2.5} />
                </button>

                {/* Single Straight Line Horizontal Shelf */}
                <main
                  ref={lineScrollRef}
                  className="flex flex-row flex-nowrap items-stretch gap-6 overflow-x-auto snap-x scroll-smooth pb-8 pt-2 px-1 no-scrollbar"
                >
                  {activeWidgets.map((w, idx) => {
                    const isBeingDragged = draggedWidgetId === w.id;
                    const isDragOver = dragOverWidgetId === w.id && draggedWidgetId !== w.id;
                    const isSelected = selectedWidgetId === w.id;

                    return (
                      <div
                        key={w.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, w.id)}
                        onDragOver={(e) => handleDragOver(e, w.id)}
                        onDragLeave={(e) => handleDragLeave(e, w.id)}
                        onDrop={(e) => handleDropToWidget(e, w.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => {
                          if (isEditMode) setSelectedWidgetId(w.id);
                        }}
                        className={`relative flex-shrink-0 w-[380px] sm:w-[440px] h-[520px] snap-start transition-all duration-300 group/widget ${
                          isBeingDragged
                            ? 'opacity-30 scale-[0.98] ring-2 ring-[#0071e3] ring-dashed rounded-3xl'
                            : isDragOver
                            ? 'ring-2 ring-[#0071e3] ring-offset-4 rounded-3xl scale-[1.01] shadow-2xl z-10'
                            : isSelected && isEditMode
                            ? 'scale-[1.005] z-10'
                            : ''
                        } ${isEditMode ? 'cursor-grab active:cursor-grabbing' : ''}`}
                      >
                        {/* Ghost Drop Zone Indicator */}
                        {isDragOver && (
                          <div className="absolute inset-0 rounded-[24px] border-2 border-dashed border-[#0071e3] bg-[#0071e3]/10 backdrop-blur-xs flex items-center justify-center pointer-events-none z-30 animate-pulse">
                            <span className="text-xs font-semibold text-[#0071e3] dark:text-[#0a84ff] bg-white dark:bg-[#1c1c1e] px-3 py-1 rounded-full shadow-lg border border-[#0071e3]/20 flex items-center gap-1.5">
                              <Sparkles size={12} />
                              <span>Place Widget Here</span>
                            </span>
                          </div>
                        )}

                        {/* Android Edit Controls for Line Mode */}
                        {isEditMode && (
                          <div className="absolute inset-0 pointer-events-none rounded-[22px] ring-2 ring-[#0071e3] shadow-[0_0_24px_rgba(0,113,227,0.2)] z-20 transition-all">
                            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 pointer-events-auto px-3 py-0.5 rounded-full bg-[#0071e3] text-white text-[11px] font-mono font-bold shadow-lg flex items-center gap-1.5 select-none z-30">
                              <Grid3X3 size={11} strokeWidth={2.5} />
                              <span>Slot #{idx + 1}</span>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const next = widgets.map((item) =>
                                  item.id === w.id ? { ...item, visible: false } : item
                                );
                                setWidgets(next);
                              }}
                              className="absolute -top-3 -right-3 pointer-events-auto w-6 h-6 rounded-full bg-[#ff3b30] hover:bg-[#d70015] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-110 cursor-pointer z-30"
                              title="Remove widget"
                            >
                              <X size={12} strokeWidth={3} />
                            </button>

                            <div
                              className="absolute -top-3 -left-3 pointer-events-auto px-2 py-0.5 rounded-full bg-white dark:bg-[#1e1e20] border border-black/10 dark:border-white/10 shadow-md flex items-center gap-1 text-[10px] font-medium text-slate-700 dark:text-slate-300 z-30 cursor-grab active:cursor-grabbing"
                              title="Drag to reorder"
                            >
                              <GripVertical size={11} className="text-[#0071e3]" />
                              <span className="font-semibold">{w.title}</span>
                            </div>
                          </div>
                        )}

                        {/* Nudge Controls */}
                        {(isEditMode || isHeaderHovered) && (
                          <div className="absolute -bottom-3.5 left-4 right-4 z-30 flex items-center justify-between px-3 py-1 rounded-full bg-white/95 dark:bg-[#1e1e20]/95 backdrop-blur-2xl border border-black/10 dark:border-white/10 shadow-xl text-[10px] animate-in fade-in duration-150">
                            <span className="text-[10px] font-mono text-[#86868b] uppercase tracking-wider">Order:</span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleNudgePosition(w.id, 'start');
                                }}
                                className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 disabled:opacity-20 cursor-pointer"
                                title="Move to Front"
                              >
                                <ChevronsLeft size={12} strokeWidth={2.5} />
                              </button>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleNudgePosition(w.id, 'left');
                                }}
                                className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 disabled:opacity-20 cursor-pointer"
                                title="Move Left"
                              >
                                <ChevronLeft size={12} strokeWidth={2.5} />
                              </button>
                              <button
                                type="button"
                                disabled={idx === activeWidgets.length - 1}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleNudgePosition(w.id, 'right');
                                }}
                                className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 disabled:opacity-20 cursor-pointer"
                                title="Move Right"
                              >
                                <ChevronRight size={12} strokeWidth={2.5} />
                              </button>
                              <button
                                type="button"
                                disabled={idx === activeWidgets.length - 1}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleNudgePosition(w.id, 'end');
                                }}
                                className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 disabled:opacity-20 cursor-pointer"
                                title="Move to End"
                              >
                                <ChevronsRight size={12} strokeWidth={2.5} />
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Widget Content Inner Wrapper */}
                        <div className="h-full flex flex-col">{renderWidgetComponent(w.id, w, 2)}</div>
                      </div>
                    );
                  })}
                </main>
              </div>
            );
          }

          // User-configured grid columns count (1 to 6)
          const targetCols = Math.max(1, Math.min(6, columnsCount || 4));

          // Run Auto-Fitted Elastic Spans or Strict Android Grid Spans
          const fittedWidgets = calculateAutoFittedSpans(activeWidgets, targetCols, autoFillGaps);

          const gridColsClass = {
            1: 'grid-cols-1',
            2: 'grid-cols-1 sm:grid-cols-2',
            3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
            4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
            5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
            6: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'
          }[targetCols] || 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

          return (
            <main className={`mt-6 grid ${gridColsClass} gap-6 items-stretch auto-rows-[minmax(350px,auto)] transition-all`}>
              {fittedWidgets.map((w, idx) => {
                const effectiveSpan = Math.min(w.effectiveSpan || 2, targetCols);
                const colSpanClass = {
                  1: 'col-span-1',
                  2: 'col-span-1 sm:col-span-2',
                  3: 'col-span-1 sm:col-span-2 lg:col-span-3',
                  4: 'col-span-1 sm:col-span-2 lg:col-span-4',
                  5: 'col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-5',
                  6: 'col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-6'
                }[effectiveSpan] || 'col-span-1 sm:col-span-2';

                const rowSpanClass = {
                  1: 'row-span-1 min-h-[350px] h-full',
                  2: 'row-span-2 min-h-[724px] h-full',
                  3: 'row-span-3 min-h-[1098px] h-full'
                }[w.rowSpan || 1] || 'row-span-1 min-h-[350px] h-full';

                const isBeingDragged = draggedWidgetId === w.id;
                const isDragOver = dragOverWidgetId === w.id && draggedWidgetId !== w.id;
                const isSelected = selectedWidgetId === w.id;

                return (
                  <div
                    key={w.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, w.id)}
                    onDragOver={(e) => handleDragOver(e, w.id)}
                    onDragLeave={(e) => handleDragLeave(e, w.id)}
                    onDrop={(e) => handleDropToWidget(e, w.id)}
                    onDragEnd={handleDragEnd}
                    onClick={() => {
                      if (isEditMode) setSelectedWidgetId(w.id);
                    }}
                    className={`relative transition-all duration-300 group/widget ${colSpanClass} ${rowSpanClass} ${
                      isBeingDragged
                        ? 'opacity-30 scale-[0.98] ring-2 ring-[#0071e3] ring-dashed rounded-3xl'
                        : isDragOver
                        ? 'ring-2 ring-[#0071e3] ring-offset-4 rounded-3xl scale-[1.01] shadow-2xl z-10'
                        : isSelected && isEditMode
                        ? 'scale-[1.005] z-10'
                        : ''
                    } ${isEditMode ? 'cursor-grab active:cursor-grabbing' : ''}`}
                    style={{
                      gridColumn: `span ${effectiveSpan} / span ${effectiveSpan}`
                    }}
                  >
                    {/* Ghost Drop Zone Indicator when Dragging */}
                    {isDragOver && (
                      <div className="absolute inset-0 rounded-[24px] border-2 border-dashed border-[#0071e3] bg-[#0071e3]/10 backdrop-blur-xs flex items-center justify-center pointer-events-none z-30 animate-pulse">
                        <span className="text-xs font-semibold text-[#0071e3] dark:text-[#0a84ff] bg-white dark:bg-[#1c1c1e] px-3 py-1 rounded-full shadow-lg border border-[#0071e3]/20 flex items-center gap-1.5">
                          <Sparkles size={12} />
                          <span>Place Widget Here</span>
                        </span>
                      </div>
                    )}

                    {/* Android Material You Resize Box & Active Bounding Handles */}
                    {isEditMode && (
                      <div className="absolute inset-0 pointer-events-none rounded-[22px] ring-2 ring-[#0071e3] shadow-[0_0_24px_rgba(0,113,227,0.2)] z-20 transition-all">
                        {/* Android Dimension Badge (e.g. 2 x 2, 4 x 2) */}
                        <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 pointer-events-auto px-3 py-0.5 rounded-full bg-[#0071e3] text-white text-[11px] font-mono font-bold shadow-lg flex items-center gap-1.5 select-none z-30 transition-transform ${
                          resizingInfo?.widgetId === w.id ? 'scale-110 ring-2 ring-white' : ''
                        }`}>
                          <Grid3X3 size={11} strokeWidth={2.5} />
                          <span>
                            {effectiveSpan} × {w.rowSpan || 1}
                          </span>
                        </div>

                        {/* Top-Right: Android Remove (✕) Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const next = widgets.map((item) =>
                              item.id === w.id ? { ...item, visible: false } : item
                            );
                            setWidgets(next);
                          }}
                          className="absolute -top-3 -right-3 pointer-events-auto w-6 h-6 rounded-full bg-[#ff3b30] hover:bg-[#d70015] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-110 cursor-pointer z-30"
                          title="Remove widget from homescreen"
                        >
                          <X size={12} strokeWidth={3} />
                        </button>

                        {/* Top-Left: Reorder Grip Pill */}
                        <div
                          className="absolute -top-3 -left-3 pointer-events-auto px-2 py-0.5 rounded-full bg-white dark:bg-[#1e1e20] border border-black/10 dark:border-white/10 shadow-md flex items-center gap-1 text-[10px] font-medium text-slate-700 dark:text-slate-300 z-30 cursor-grab active:cursor-grabbing"
                          title="Drag anywhere to move"
                        >
                          <GripVertical size={11} className="text-[#0071e3]" />
                          <span className="font-semibold">{w.title}</span>
                        </div>

                        {/* Android Interactive Circular Resize Handles */}
                        {/* 1. Right Edge (Width) Handle */}
                        <div
                          onMouseDown={(e) => handleStartResize(e, w.id, 'right', effectiveSpan, w.rowSpan || 1)}
                          className="absolute top-1/2 -right-2 -translate-y-1/2 pointer-events-auto w-4 h-4 rounded-full bg-white dark:bg-[#1c1c1e] border-2 border-[#0071e3] shadow-md hover:scale-125 transition-transform cursor-ew-resize flex items-center justify-center z-30"
                          title="Drag to resize width"
                        >
                          <div className="w-1 h-2 bg-[#0071e3] rounded-full" />
                        </div>

                        {/* 2. Left Edge (Width) Handle */}
                        <div
                          onMouseDown={(e) => handleStartResize(e, w.id, 'left', effectiveSpan, w.rowSpan || 1)}
                          className="absolute top-1/2 -left-2 -translate-y-1/2 pointer-events-auto w-4 h-4 rounded-full bg-white dark:bg-[#1c1c1e] border-2 border-[#0071e3] shadow-md hover:scale-125 transition-transform cursor-ew-resize flex items-center justify-center z-30"
                          title="Drag to resize width"
                        >
                          <div className="w-1 h-2 bg-[#0071e3] rounded-full" />
                        </div>

                        {/* 3. Bottom Edge (Height) Handle */}
                        <div
                          onMouseDown={(e) => handleStartResize(e, w.id, 'bottom', effectiveSpan, w.rowSpan || 1)}
                          className="absolute -bottom-2 left-1/2 -translate-x-1/2 pointer-events-auto w-4 h-4 rounded-full bg-white dark:bg-[#1c1c1e] border-2 border-[#0071e3] shadow-md hover:scale-125 transition-transform cursor-ns-resize flex items-center justify-center z-30"
                          title="Drag to resize height"
                        >
                          <div className="w-2 h-1 bg-[#0071e3] rounded-full" />
                        </div>

                        {/* 4. Bottom-Right Corner Handle (Both Width & Height) */}
                        <div
                          onMouseDown={(e) => handleStartResize(e, w.id, 'corner', effectiveSpan, w.rowSpan || 1)}
                          className="absolute -bottom-2.5 -right-2.5 pointer-events-auto w-5 h-5 rounded-full bg-[#0071e3] text-white shadow-lg hover:scale-125 transition-transform cursor-nwse-resize flex items-center justify-center z-30"
                          title="Drag to resize both width and height"
                        >
                          <Maximize2 size={10} strokeWidth={3} className="rotate-90" />
                        </div>
                      </div>
                    )}

                    {/* Android Size Quick-Preset Bar (Floating directly below widget in edit mode) */}
                    {(isEditMode || isHeaderHovered) && (
                      <div className="absolute -bottom-3.5 left-2 right-2 z-30 flex items-center justify-between px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#1e1e20]/95 backdrop-blur-2xl border border-black/10 dark:border-white/10 shadow-xl text-[10px] animate-in fade-in duration-150">
                        {/* Location Nudge Arrows */}
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNudgePosition(w.id, 'start');
                            }}
                            className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 disabled:opacity-20 cursor-pointer"
                            title="Move to Front"
                          >
                            <ChevronsLeft size={11} strokeWidth={2.5} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNudgePosition(w.id, 'left');
                            }}
                            className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 disabled:opacity-20 cursor-pointer"
                            title="Move Left"
                          >
                            <ChevronLeft size={11} strokeWidth={2.5} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === fittedWidgets.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNudgePosition(w.id, 'right');
                            }}
                            className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 disabled:opacity-20 cursor-pointer"
                            title="Move Right"
                          >
                            <ChevronRight size={11} strokeWidth={2.5} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === fittedWidgets.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNudgePosition(w.id, 'end');
                            }}
                            className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 disabled:opacity-20 cursor-pointer"
                            title="Move to End"
                          >
                            <ChevronsRight size={11} strokeWidth={2.5} />
                          </button>
                        </div>

                        <div className="h-3 w-px bg-black/10 dark:bg-white/10 mx-1" />

                        {/* Android Standard Widget Size Presets */}
                        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                          {ANDROID_PRESETS.map((preset) => {
                            const isMatch =
                              (preset.col === 99
                                ? effectiveSpan === targetCols
                                : effectiveSpan === preset.col) && (w.rowSpan || 1) === preset.row;

                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleUpdateSize(w.id, preset.col, preset.row);
                                }}
                                className={`px-1.5 py-0.5 rounded font-mono font-bold text-[9px] transition-all cursor-pointer ${
                                  isMatch
                                    ? 'bg-[#0071e3] text-white shadow-xs'
                                    : 'bg-black/5 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-black/10'
                                }`}
                                title={preset.title}
                              >
                                {preset.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Widget Content Inner Wrapper */}
                    <div className="h-full flex flex-col">{renderWidgetComponent(w.id, w, effectiveSpan)}</div>
                  </div>
                );
              })}
            </main>
          );
        })()}
      </div>

      {/* Floating Layout Adjuster Side Drawer with Slider (Non-fullscreen!) */}
      <WidgetMatrixModal
        isOpen={showWidgetMatrix}
        onClose={() => setShowWidgetMatrix(false)}
        widgetConfig={widgets}
        onSaveWidgets={handleSaveWidgets}
        columnsCount={columnsCount}
        onColumnsChange={(cols) => setColumnsCount(cols)}
        isEditMode={isEditMode}
        onToggleEditMode={() => setIsEditMode(!isEditMode)}
      />

      {/* Settings Modal */}
      <ConfigWizardModal
        isOpen={showConfigWizard}
        onClose={() => setShowConfigWizard(false)}
        config={dashboardConfig}
        onSave={(newCfg) => setDashboardConfig(newCfg)}
      />

      {/* Architectural Spec Sheet Modal */}
      <SpecDrawingModal
        isOpen={showSpecDrawing}
        onClose={() => setShowSpecDrawing(false)}
      />
    </div>
  );
}

export default App;
