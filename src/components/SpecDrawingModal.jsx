import React, { useState } from 'react';
import { X, ExternalLink, Compass, Check, Copy } from 'lucide-react';

const SPEC_TOKENS = {
  spacing: [
    { code: 'S1', name: 'chassis-pad', val: '24px', desc: 'Outer container padding inside silicon window frame' },
    { code: 'S2', name: 'well-pad', val: '16px', desc: 'Internal bento card tile padding' },
    { code: 'S3', name: 'bento-gap', val: '20px', desc: 'Bento matrix uniform horizontal & vertical column gap' },
    { code: 'S4', name: 'slot-gap', val: '12px', desc: 'Spacing between micro-controls and card sub-slots' },
    { code: 'S5', name: 'micro-gap', val: '6px', desc: 'Distance between icon box and slot text' },
    { code: 'S6', name: 'inner-inset', val: '14px', desc: 'Concentric well offset depth (R2 = R1 - B - S6)' }
  ],
  radiiAndCurvature: [
    { code: 'R1', name: 'r-chassis', val: '22px (squircle)', desc: 'Outer container card corner radius' },
    { code: 'R2', name: 'r-well', val: '18px (derived)', desc: 'Recessed well inner corners' },
    { code: 'R3', name: 'r-button', val: '12px', desc: 'Tactile control key perimeter radius' },
    { code: 'R4', name: 'r-pill', val: 'h ÷ 2 (9999px)', desc: 'Capsule badges & status pills' }
  ],
  sizingAndHeights: [
    { code: 'W', name: 'chassis-w', val: '1024–1720px', desc: 'Scalable fluid chassis responsive span' },
    { code: 'H0', name: 'titlebar-h', val: '38px', desc: 'Integrated macOS traffic light window titlebar' },
    { code: 'H1', name: 'header-h', val: '96px', desc: 'Command mission header & chronometer card' },
    { code: 'H2', name: 'dock-card-h', val: '180px', desc: 'Launchpad 8-icon squircle dock matrix' },
    { code: 'H3', name: 'stream-card-h', val: '110px', desc: 'Now playing audio & visualizer zone' },
    { code: 'H4', name: 'input-h', val: '40px', desc: 'Standard iOS-style input field height' },
    { code: 'H5', name: 'row-h', val: '44px', desc: 'Reminders list item touch target height' },
    { code: 'Z1', name: 'chrono-bead', val: 'Ø 14px', desc: 'Activity focus progress ring leading tip' },
    { code: 'Z2', name: 'squircle-icon', val: '44 × 44px', desc: 'Apple dock squircle application launcher' }
  ],
  shadowAndEnvelope: [
    { code: 'E1', name: 'shadow-y', val: '8px', desc: 'Ambient diffuse shadow vertical displacement' },
    { code: 'E2', name: 'shadow-blur', val: '30px', desc: 'Smooth Gaussian blur envelope' },
    { code: 'E3', name: 'shadow-spread', val: '-4px', desc: 'Negative spread for clean non-muddy shadows' },
    { code: 'BL', name: 'ambient-diffuse', val: '0 0 1px 0.08', desc: '1px perimeter stroke vibrancy highlight' }
  ]
};

export function SpecDrawingModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('sheet'); // 'sheet' | 'tokens'
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleOpenExternal = () => {
    window.open('/docs/apple-ui-dimensional-drawing.html', '_blank');
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText('UI-DASH-003 · COMMAND STATION PRO V3.0');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white/95 dark:bg-[#1c1c1e]/95 backdrop-blur-2xl w-full max-w-6xl max-h-[92vh] rounded-[28px] border border-black/10 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden transition-all">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0071e3]/10 dark:bg-[#0a84ff]/20 text-[#0071e3] dark:text-[#0a84ff] flex items-center justify-center">
              <Compass size={18} strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[17px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-tight">
                  Design Specifications
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[#86868b] dark:text-[#a1a1a6]">
                  UI-DASH-003 · REV D
                </span>
              </div>
              <p className="text-xs text-[#86868b] dark:text-[#a1a1a6]">
                Component anatomy, spacing tokens, and layout dimensions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenExternal}
              className="px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Open full sheet in new tab"
            >
              <ExternalLink size={13} strokeWidth={2} />
              <span className="hidden sm:inline">Open Standalone</span>
            </button>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center justify-center transition-colors cursor-pointer"
              title="Close"
            >
              <X size={15} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 py-2.5 bg-black/[0.02] dark:bg-white/[0.02] border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
          <div className="flex p-1 bg-black/[0.04] dark:bg-white/[0.06] rounded-full gap-1">
            <button
              onClick={() => setActiveTab('sheet')}
              className={`px-4 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'sheet'
                  ? 'bg-white dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-[#f5f5f7] shadow-xs'
                  : 'text-[#86868b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]'
              }`}
            >
              Dimensional Blueprint Sheet
            </button>
            <button
              onClick={() => setActiveTab('tokens')}
              className={`px-4 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'tokens'
                  ? 'bg-white dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-[#f5f5f7] shadow-xs'
                  : 'text-[#86868b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]'
              }`}
            >
              System Tokens & Formulas
            </button>
          </div>

          <button
            onClick={handleCopyCode}
            className="flex items-center gap-1.5 text-xs text-[#86868b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7] cursor-pointer"
          >
            {copied ? <Check size={12} className="text-[#34c759]" /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy DWG ID'}</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto bg-neutral-100 dark:bg-[#121214] p-4 sm:p-6">
          {activeTab === 'sheet' ? (
            <div className="w-full bg-white rounded-2xl shadow-sm border border-black/10 overflow-hidden">
              <iframe
                src="/docs/apple-ui-dimensional-drawing.html"
                title="Apple UI Dimensional Drawing Sheet"
                className="w-full h-[65vh] border-0"
              />
            </div>
          ) : (
            <div className="space-y-6 max-w-4xl mx-auto">
              {/* Spacing Tokens */}
              <div className="bg-white dark:bg-[#1e1e20] rounded-2xl p-5 border border-black/[0.06] dark:border-white/[0.08] shadow-xs">
                <h3 className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#0071e3]" />
                  <span>Spacing Tokens (S#)</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {SPEC_TOKENS.spacing.map((t) => (
                    <div key={t.code} className="p-3 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.08]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs font-bold text-[#0071e3] dark:text-[#0a84ff]">{t.code}</span>
                        <span className="font-mono text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">{t.val}</span>
                      </div>
                      <div className="text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">{t.name}</div>
                      <div className="text-[11px] text-[#86868b] dark:text-[#a1a1a6] mt-0.5">{t.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sizing & Heights */}
              <div className="bg-white dark:bg-[#1e1e20] rounded-2xl p-5 border border-black/[0.06] dark:border-white/[0.08] shadow-xs">
                <h3 className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#34c759]" />
                  <span>Sizing & Heights (H# / Z#)</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {SPEC_TOKENS.sizingAndHeights.map((t) => (
                    <div key={t.code} className="p-3 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.08]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs font-bold text-[#34c759]">{t.code}</span>
                        <span className="font-mono text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">{t.val}</span>
                      </div>
                      <div className="text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">{t.name}</div>
                      <div className="text-[11px] text-[#86868b] dark:text-[#a1a1a6] mt-0.5">{t.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Radii & Curvature */}
              <div className="bg-white dark:bg-[#1e1e20] rounded-2xl p-5 border border-black/[0.06] dark:border-white/[0.08] shadow-xs">
                <h3 className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#ff9500]" />
                  <span>Radii & Curvature (R#)</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SPEC_TOKENS.radiiAndCurvature.map((t) => (
                    <div key={t.code} className="p-3 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.08]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs font-bold text-[#ff9500]">{t.code}</span>
                        <span className="font-mono text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">{t.val}</span>
                      </div>
                      <div className="text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">{t.name}</div>
                      <div className="text-[11px] text-[#86868b] dark:text-[#a1a1a6] mt-0.5">{t.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-black/[0.02] dark:bg-white/[0.02] border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
          <div className="text-xs text-[#86868b] dark:text-[#a1a1a6] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34c759]" />
            <span>Spec Compliant · Apple Accessory Standard 1:1</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium shadow-sm transition-all cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
