import React from 'react';
import {
  X,
  LayoutGrid,
  ChevronUp,
  ChevronDown,
  Columns,
  Move
} from 'lucide-react';

export function WidgetMatrixModal({
  isOpen,
  onClose,
  widgetConfig,
  onSaveWidgets,
  columnsCount = 4,
  onColumnsChange,
  isEditMode = false,
  onToggleEditMode
}) {
  if (!isOpen) return null;

  const activeCount = widgetConfig.filter((w) => w.visible).length;

  const handleUpdateSize = (widgetId, colSpan, rowSpan) => {
    const updated = widgetConfig.map((w) => {
      if (w.id === widgetId) {
        return {
          ...w,
          colSpan: colSpan !== undefined ? colSpan : w.colSpan || 2,
          rowSpan: rowSpan !== undefined ? rowSpan : w.rowSpan || 1
        };
      }
      return w;
    });
    onSaveWidgets(updated);
  };

  return (
    /* Floating Side Panel — Android Homescreen Widget Catalog & Sizing */
    <aside
      aria-label="Customize Layout"
      className="fixed top-14 right-4 sm:right-6 bottom-6 w-[360px] sm:w-[440px] bg-white/95 dark:bg-[#1c1c1e]/95 backdrop-blur-3xl rounded-[28px] border border-black/10 dark:border-white/10 shadow-2xl z-50 flex flex-col justify-between overflow-hidden animate-in slide-in-from-right-8 duration-200 transition-all select-none"
    >
      {/* Panel Header */}
      <div className="px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#0071e3]/10 dark:bg-[#0a84ff]/20 text-[#0071e3] dark:text-[#0a84ff] flex items-center justify-center">
            <LayoutGrid size={16} strokeWidth={2.2} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-tight">
              Homescreen Widgets Catalog
            </h2>
            <p className="text-[11px] text-[#86868b] dark:text-[#a1a1a6]">
              {activeCount} of {widgetConfig.length} widgets active • Android Sizing
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center justify-center transition-colors cursor-pointer"
          title="Close Layout Editor"
        >
          <X size={14} strokeWidth={2.5} />
        </button>
      </div>

      {/* Grid Columns Density Slider & Canvas Free-Move Toggle */}
      <div className="px-5 py-3.5 bg-black/[0.02] dark:bg-white/[0.02] border-b border-black/[0.06] dark:border-white/[0.08] space-y-3">
        {/* Master Columns Slider */}
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7] mb-1.5">
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <Columns size={13} className="text-[#0071e3]" />
              <span>Homescreen Grid Columns</span>
            </div>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[#0071e3] dark:text-[#0a84ff] font-semibold">
              {columnsCount} Columns
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] text-[#86868b] font-mono">1</span>
            <input
              type="range"
              min="1"
              max="6"
              step="1"
              value={columnsCount}
              onChange={(e) => onColumnsChange && onColumnsChange(Number(e.target.value))}
              className="flex-1 accent-[#0071e3] h-1.5 bg-black/10 dark:bg-white/10 rounded-full cursor-pointer"
            />
            <span className="text-[10px] text-[#86868b] font-mono">6</span>
          </div>
        </div>

        {/* Free Move Mode Toggle Button */}
        <button
          onClick={onToggleEditMode}
          className={`w-full py-2 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs ${
            isEditMode
              ? 'bg-[#0071e3] text-white shadow-md'
              : 'bg-black/5 dark:bg-white/10 text-slate-800 dark:text-slate-200 hover:bg-black/10'
          }`}
        >
          <Move size={13} />
          <span>{isEditMode ? 'Exit Homescreen Edit Mode' : 'Enter Android Homescreen Edit Mode'}</span>
        </button>
      </div>

      {/* Widget Size, Visibility & Location List */}
      <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] dark:text-[#a1a1a6] px-1 flex items-center justify-between">
          <span>Widget Size & Position</span>
          <span>Order</span>
        </div>

        {widgetConfig.map((widget, idx) => {
          const colSpan = widget.colSpan || 2;
          const rowSpan = widget.rowSpan || 1;

          return (
            <div
              key={widget.id}
              className={`p-3 rounded-2xl border transition-all space-y-2.5 ${
                widget.visible
                  ? 'bg-white dark:bg-[#252528] border-black/[0.08] dark:border-white/[0.08] shadow-xs'
                  : 'bg-black/[0.01] dark:bg-white/[0.01] border-transparent opacity-50'
              }`}
            >
              {/* Top Row: Toggle, Title & Move Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                  {/* Switch */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={widget.visible}
                    onClick={() => {
                      const updated = widgetConfig.map((w) =>
                        w.id === widget.id ? { ...w, visible: !w.visible } : w
                      );
                      onSaveWidgets(updated);
                    }}
                    className={`w-9 h-5 rounded-full transition-colors relative flex-shrink-0 cursor-pointer ${
                      widget.visible ? 'bg-[#34c759]' : 'bg-[#e5e5ea] dark:bg-[#3a3a3c]'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                        widget.visible ? 'translate-x-[18px]' : 'translate-x-[2px]'
                      } top-[2px]`}
                    />
                  </button>

                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-tight truncate flex items-center gap-1.5">
                      <span>{widget.title}</span>
                      <span className="text-[10px] text-[#86868b] font-normal font-mono">
                        #{idx + 1}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Move Up / Down Buttons */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      if (idx === 0) return;
                      const next = [...widgetConfig];
                      const temp = next[idx - 1];
                      next[idx - 1] = next[idx];
                      next[idx] = temp;
                      onSaveWidgets(next);
                    }}
                    className="p-1 rounded-lg border border-black/[0.06] dark:border-white/[0.08] bg-black/[0.02] dark:bg-white/[0.04] hover:bg-black/10 dark:hover:bg-white/10 text-[#1d1d1f] dark:text-[#f5f5f7] disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer"
                    title="Move Earlier in Grid"
                  >
                    <ChevronUp size={13} strokeWidth={2.5} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === widgetConfig.length - 1}
                    onClick={() => {
                      if (idx === widgetConfig.length - 1) return;
                      const next = [...widgetConfig];
                      const temp = next[idx + 1];
                      next[idx + 1] = next[idx];
                      next[idx] = temp;
                      onSaveWidgets(next);
                    }}
                    className="p-1 rounded-lg border border-black/[0.06] dark:border-white/[0.08] bg-black/[0.02] dark:bg-white/[0.04] hover:bg-black/10 dark:hover:bg-white/10 text-[#1d1d1f] dark:text-[#f5f5f7] disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer"
                    title="Move Later in Grid"
                  >
                    <ChevronDown size={13} strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              {/* Bottom Row: Android Width & Height Grid Dimensions */}
              {widget.visible && (
                <div className="pt-2 border-t border-black/[0.04] dark:border-white/[0.04] flex flex-col gap-1.5 text-[11px]">
                  {/* Width Spans */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-[#86868b]">Width:</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5, 6].slice(0, Math.max(3, columnsCount)).map((span) => (
                        <button
                          key={span}
                          onClick={() => handleUpdateSize(widget.id, span, rowSpan)}
                          className={`px-2 py-0.5 rounded-md font-mono text-[10px] transition-all cursor-pointer ${
                            colSpan === span
                              ? 'bg-[#0071e3] text-white font-bold shadow-xs'
                              : 'bg-black/[0.04] dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-black/[0.08]'
                          }`}
                          title={`${span} Column${span > 1 ? 's' : ''} Wide`}
                        >
                          {span === columnsCount ? 'Full' : `${span}x`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Height Rows */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-[#86868b]">Height:</span>
                    <div className="flex items-center gap-1">
                      {[
                        { r: 1, label: '1 Row (Compact)' },
                        { r: 2, label: '2 Rows (Tall)' },
                        { r: 3, label: '3 Rows (Deep)' }
                      ].map((item) => (
                        <button
                          key={item.r}
                          onClick={() => handleUpdateSize(widget.id, colSpan, item.r)}
                          className={`px-2 py-0.5 rounded-md text-[10px] transition-all cursor-pointer font-medium ${
                            rowSpan === item.r
                              ? 'bg-[#0071e3] text-white font-semibold'
                              : 'bg-black/[0.04] dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-black/[0.08]'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Panel Footer */}
      <div className="px-5 py-3.5 bg-black/[0.02] dark:bg-white/[0.02] border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
        <span className="text-[11px] text-[#86868b] dark:text-[#a1a1a6]">
          Live drag & sizing active
        </span>
        <button
          onClick={onClose}
          className="px-4 py-1.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium shadow-xs transition-all cursor-pointer"
        >
          Done
        </button>
      </div>
    </aside>
  );
}
