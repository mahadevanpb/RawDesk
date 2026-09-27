import React from 'react';
import { X, LayoutGrid, Check } from 'lucide-react';

export function WidgetMatrixModal({ isOpen, onClose, widgetConfig, onSaveWidgets }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="brutal-card bg-white w-full max-w-xl flex flex-col justify-between overflow-hidden shadow-[12px_12px_0px_#000]">
        {/* Modal Window Header */}
        <div className="bg-[#4deeea] p-4 border-b-4 border-black flex items-center justify-between text-black">
          <div className="flex items-center gap-2 font-mono font-black uppercase text-sm text-black">
            <LayoutGrid size={18} className="stroke-[3] text-black" />
            <span className="text-black">WIDGET MATRIX // ARRANGE & TOGGLE</span>
          </div>
          <button
            onClick={onClose}
            className="skeuo-btn p-1 bg-white text-black hover:bg-[#ff5252] hover:text-white transition-colors"
          >
            <X size={16} className="stroke-[3]" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-4 font-mono text-black bg-white max-h-[70vh]">
          <div className="flex items-center justify-between border-b-2 border-black pb-2">
            <div className="text-xs font-black uppercase tracking-wider bg-black text-[#ffe600] px-2 py-1 inline-block border border-black shadow-[2px_2px_0px_#000]">
              ACTIVE WIDGETS ({widgetConfig.filter(w => w.visible).length}/{widgetConfig.length})
            </div>
            <div className="text-[10px] text-black/60 font-black">
              USE ▲ / ▼ TO REORDER
            </div>
          </div>

          <div className="space-y-2.5">
            {widgetConfig.map((widget, idx) => (
              <div
                key={widget.id}
                className={`p-3 border-2 border-black flex items-center justify-between transition-all ${
                  widget.visible
                    ? 'bg-white shadow-[3px_3px_0px_#000]'
                    : 'bg-neutral-100 opacity-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={widget.visible}
                    onChange={() => {
                      const updated = widgetConfig.map(w =>
                        w.id === widget.id ? { ...w, visible: !w.visible } : w
                      );
                      onSaveWidgets(updated);
                    }}
                    className="w-4 h-4 accent-black cursor-pointer"
                    id={`widget-toggle-${widget.id}`}
                  />
                  <label htmlFor={`widget-toggle-${widget.id}`} className="cursor-pointer select-none">
                    <div className="text-xs font-black uppercase tracking-tight text-black flex items-center gap-2">
                      <span>{widget.title}</span>
                      {!widget.visible && (
                        <span className="text-[9px] bg-red-100 text-red-700 px-1 border border-red-500">
                          HIDDEN
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-black/60">
                      {widget.description}
                    </div>
                  </label>
                </div>

                <div className="flex items-center gap-1.5">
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
                    className="p-1.5 border border-black bg-white hover:bg-[#ffe600] disabled:opacity-30 disabled:hover:bg-white text-xs font-black font-mono transition-colors"
                    title="Move Up"
                  >
                    ▲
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
                    className="p-1.5 border border-black bg-white hover:bg-[#ffe600] disabled:opacity-30 disabled:hover:bg-white text-xs font-black font-mono transition-colors"
                    title="Move Down"
                  >
                    ▼
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Action Controls */}
        <div className="p-4 bg-[#f4ebd9] border-t-4 border-black flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="skeuo-btn bg-black text-[#ffe600] px-6 py-2.5 text-xs font-black flex items-center gap-2 cursor-pointer"
          >
            <Check size={16} className="stroke-[3]" />
            <span>CONFIRM & APPLY</span>
          </button>
        </div>
      </div>
    </div>
  );
}
