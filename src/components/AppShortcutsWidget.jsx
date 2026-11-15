import React, { useState } from 'react';
import {
  ExternalLink,
  Plus,
  Trash2,
  LayoutGrid,
  Search,
  X,
  Laptop,
  Check,
  HardDrive
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const DEFAULT_SHORTCUTS = [
  {
    id: 'antigravity',
    name: 'Antigravity',
    category: 'Intelligence',
    protocol: 'antigravity://',
    command: 'agy || code',
    url: 'https://antigravity.google',
    gradient: 'from-amber-400 to-amber-600 text-white',
    desc: 'Agentic Environment'
  },
  {
    id: 'claude',
    name: 'Claude',
    category: 'Intelligence',
    protocol: 'claude://',
    command: 'claude',
    url: 'https://claude.ai',
    gradient: 'from-orange-500 to-rose-600 text-white',
    desc: 'Anthropic AI'
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    category: 'Intelligence',
    protocol: 'chatgpt://',
    command: 'chatgpt',
    url: 'https://chatgpt.com',
    gradient: 'from-emerald-500 to-teal-700 text-white',
    desc: 'OpenAI Assistant'
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'Productivity',
    protocol: 'notion://',
    command: 'notion',
    url: 'https://notion.so',
    gradient: 'from-slate-700 to-slate-900 text-white',
    desc: 'Docs & Projects'
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'Studio',
    protocol: 'figma://',
    command: 'figma',
    url: 'https://figma.com',
    gradient: 'from-purple-500 to-indigo-600 text-white',
    desc: 'UI/UX Design'
  },
  {
    id: 'vscode',
    name: 'VS Code',
    category: 'Studio',
    protocol: 'vscode://',
    command: 'code',
    url: 'https://code.visualstudio.com',
    gradient: 'from-sky-500 to-blue-700 text-white',
    desc: 'Code Editor'
  }
];

export const AppShortcutsWidget = React.memo(function AppShortcutsWidget() {
  const [shortcuts, setShortcuts] = useLocalStorage('rawdesk_app_shortcuts_v3', DEFAULT_SHORTCUTS);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedApps, setScannedApps] = useState([]);
  const [selectedScanApps, setSelectedScanApps] = useState(new Set());
  const [scanSearch, setScanSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Manual Add Form states
  const [showManualForm, setShowManualForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newCategory, setNewCategory] = useState('Productivity');

  const categories = ['All', 'Intelligence', 'Studio', 'Productivity', 'Apps'];

  // Launch shortcut
  const handleLaunch = (shortcut) => {
    if (window.desktopAPI?.launchApp) {
      window.desktopAPI.launchApp({
        path: shortcut.path,
        protocol: shortcut.protocol,
        command: shortcut.command,
        fallbackUrl: shortcut.url
      });
    } else if (shortcut.url) {
      window.open(shortcut.url, '_blank', 'noopener,noreferrer');
    }
  };

  // 1. Scan PC for Installed Apps
  const handleScanPC = async () => {
    setShowAddMenu(false);
    setShowScanModal(true);
    setIsScanning(true);
    setSelectedScanApps(new Set());
    setScanSearch('');

    if (window.desktopAPI?.scanInstalledApps) {
      try {
        const res = await window.desktopAPI.scanInstalledApps();
        if (res.success && res.apps) {
          setScannedApps(res.apps);
        } else {
          setScannedApps([]);
        }
      } catch {
        setScannedApps([]);
      }
    } else {
      // Browser fallback simulation
      setTimeout(() => {
        setScannedApps([
          { name: 'Google Chrome', path: 'chrome.exe', type: 'executable' },
          { name: 'Spotify', path: 'spotify.exe', type: 'executable' },
          { name: 'Discord', path: 'discord.exe', type: 'executable' },
          { name: 'Visual Studio Code', path: 'code.exe', type: 'executable' },
          { name: 'Steam', path: 'steam.exe', type: 'executable' },
          { name: 'Notion', path: 'notion.exe', type: 'executable' },
          { name: 'Slack', path: 'slack.exe', type: 'executable' }
        ]);
      }, 500);
    }
    setIsScanning(false);
  };

  // Toggle selection of scanned app
  const toggleSelectScanApp = (app) => {
    const next = new Set(selectedScanApps);
    if (next.has(app.name)) {
      next.delete(app.name);
    } else {
      next.add(app.name);
    }
    setSelectedScanApps(next);
  };

  // Add selected scanned apps to launcher
  const handleAddSelectedFromScan = () => {
    const appsToAdd = scannedApps.filter((a) => selectedScanApps.has(a.name));
    const gradients = [
      'from-blue-500 to-indigo-600 text-white',
      'from-emerald-500 to-teal-700 text-white',
      'from-purple-500 to-pink-600 text-white',
      'from-amber-500 to-orange-600 text-white',
      'from-sky-500 to-blue-700 text-white'
    ];

    const newItems = appsToAdd.map((app, idx) => ({
      id: `pc-${Date.now()}-${idx}`,
      name: app.name,
      category: 'Apps',
      path: app.path,
      gradient: gradients[idx % gradients.length],
      desc: 'Installed Application'
    }));

    setShortcuts([...shortcuts, ...newItems]);
    setShowScanModal(false);
  };

  // 2. Browse for an .exe file directly
  const handleBrowseExe = async () => {
    setShowAddMenu(false);
    if (window.desktopAPI?.browseExeFile) {
      const res = await window.desktopAPI.browseExeFile();
      if (!res.canceled && res.path) {
        const newShortcut = {
          id: `exe-${Date.now()}`,
          name: res.name || 'Desktop App',
          category: 'Apps',
          path: res.path,
          gradient: 'from-slate-700 to-zinc-900 text-white',
          desc: 'Executable Application'
        };
        setShortcuts([...shortcuts, newShortcut]);
      }
    } else {
      alert('Executable browsing is available in the desktop application.');
    }
  };

  // 3. Manual Add URL / App
  const handleManualAdd = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newTarget.trim()) return;

    let target = newTarget.trim();
    let url = '';
    let path = '';
    let protocol = '';

    if (target.startsWith('http://') || target.startsWith('https://')) {
      url = target;
    } else if (target.includes('://')) {
      protocol = target;
    } else if (target.endsWith('.exe')) {
      path = target;
    } else {
      url = `https://${target}`;
    }

    const item = {
      id: `custom-${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      url,
      path,
      protocol,
      gradient: 'from-indigo-500 to-purple-600 text-white',
      desc: 'Custom Shortcut'
    };

    setShortcuts([...shortcuts, item]);
    setNewName('');
    setNewTarget('');
    setShowManualForm(false);
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    setShortcuts(shortcuts.filter((s) => s.id !== id));
  };

  // Filter shortcuts
  const filteredShortcuts = shortcuts.filter((s) => {
    const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.desc && s.desc.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const filteredScanApps = scannedApps.filter((a) =>
    a.name.toLowerCase().includes(scanSearch.toLowerCase())
  );

  return (
    <div className="apple-card p-6 flex flex-col justify-between h-full transition-all">
      <div>
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08] mb-3">
          <div className="flex items-center gap-2">
            <LayoutGrid size={16} className="text-[#0071e3]" />
            <h2 className="font-semibold text-slate-900 dark:text-white text-sm tracking-tight">
              Apps
            </h2>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[#86868b] dark:text-[#a1a1a6]">
              {shortcuts.length}
            </span>
          </div>

          {/* Add App Menu & Actions */}
          <div className="relative">
            <button
              onClick={() => setShowAddMenu(!showAddMenu)}
              className="px-3 py-1 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium transition-all shadow-xs flex items-center gap-1 cursor-pointer"
            >
              <Plus size={13} strokeWidth={2.5} />
              <span>Add App</span>
            </button>

            {/* Dropdown Options */}
            {showAddMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white/95 dark:bg-[#1e1e20]/95 backdrop-blur-2xl rounded-2xl border border-black/10 dark:border-white/10 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                <button
                  onClick={handleScanPC}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Laptop size={14} className="text-[#0071e3]" />
                  <div>
                    <div className="font-semibold">Scan PC for Apps</div>
                    <div className="text-[10px] text-[#86868b] dark:text-[#a1a1a6]">
                      Search all installed software
                    </div>
                  </div>
                </button>

                <button
                  onClick={handleBrowseExe}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <HardDrive size={14} className="text-emerald-500" />
                  <div>
                    <div className="font-semibold">Add .EXE File</div>
                    <div className="text-[10px] text-[#86868b] dark:text-[#a1a1a6]">
                      Browse executable on disk
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setShowAddMenu(false);
                    setShowManualForm(true);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <ExternalLink size={14} className="text-indigo-500" />
                  <div>
                    <div className="font-semibold">Custom Web Link / App</div>
                    <div className="text-[10px] text-[#86868b] dark:text-[#a1a1a6]">
                      Type URL or protocol
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Search & Category Filter Pills */}
        <div className="space-y-2 mb-4">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-[#86868b]" />
            <input
              type="text"
              placeholder="Filter your apps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] rounded-full focus:outline-none focus:ring-2 focus:ring-[#0071e3] text-slate-900 dark:text-white placeholder-[#86868b]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full transition-all flex-shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0071e3] text-white shadow-xs'
                    : 'bg-black/[0.03] dark:bg-white/[0.06] text-[#86868b] dark:text-[#a1a1a6] hover:bg-black/[0.06]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid of Shortcuts */}
        <div className="grid grid-cols-2 gap-2.5">
          {filteredShortcuts.map((shortcut) => (
            <div
              key={shortcut.id}
              onClick={() => handleLaunch(shortcut)}
              className="p-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.08] transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl bg-gradient-to-br ${
                    shortcut.gradient || 'from-[#0071e3] to-blue-600 text-white'
                  } flex items-center justify-center font-bold text-xs shadow-xs flex-shrink-0`}
                >
                  {shortcut.name.substring(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {shortcut.name}
                  </div>
                  <div className="text-[10px] text-[#86868b] dark:text-[#a1a1a6] truncate">
                    {shortcut.desc || shortcut.category}
                  </div>
                </div>
              </div>

              <button
                onClick={(e) => handleDelete(shortcut.id, e)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all cursor-pointer"
                title="Remove"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>

        {filteredShortcuts.length === 0 && (
          <div className="text-center py-6 text-xs text-[#86868b]">
            No apps found matching your query.
          </div>
        )}
      </div>

      {/* Manual Add Modal */}
      {showManualForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
          <div className="bg-white/95 dark:bg-[#1e1e20]/95 backdrop-blur-2xl w-full max-w-md rounded-3xl border border-black/10 dark:border-white/10 shadow-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08] mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Add Custom App or URL
              </h3>
              <button
                onClick={() => setShowManualForm(false)}
                className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300"
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleManualAdd} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-[#86868b] mb-1">
                  Application Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Linear, Slack, Photoshop"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.08] dark:border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071e3] text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#86868b] mb-1">
                  Target (Web URL, App Path, or Protocol)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. https://linear.app or C:\App.exe"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.08] dark:border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071e3] text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#86868b] mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.08] dark:border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071e3] text-slate-900 dark:text-white"
                >
                  <option value="Intelligence">Intelligence</option>
                  <option value="Studio">Studio</option>
                  <option value="Productivity">Productivity</option>
                  <option value="Apps">Apps</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowManualForm(false)}
                  className="px-4 py-2 rounded-full text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-black/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#0071e3] text-white text-xs font-medium hover:bg-[#0077ed] cursor-pointer shadow-xs"
                >
                  Add Shortcut
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PC Apps Scanner Sheet / Modal */}
      {showScanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white/95 dark:bg-[#1e1e20]/95 backdrop-blur-2xl w-full max-w-xl rounded-3xl border border-black/10 dark:border-white/10 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center">
                  <Laptop size={18} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Installed PC Applications
                  </h3>
                  <p className="text-xs text-[#86868b]">
                    {scannedApps.length} applications detected across your system
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowScanModal(false)}
                className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300"
              >
                <X size={14} />
              </button>
            </div>

            {/* Search Filter */}
            <div className="p-4 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-2.5 text-[#86868b]" />
                <input
                  type="text"
                  placeholder="Search discovered apps..."
                  value={scanSearch}
                  onChange={(e) => setScanSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071e3] text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-1.5 max-h-[50vh]">
              {isScanning ? (
                <div className="text-center py-12 text-xs text-[#86868b]">
                  Scanning system programs and shortcuts...
                </div>
              ) : filteredScanApps.length === 0 ? (
                <div className="text-center py-12 text-xs text-[#86868b]">
                  No matching applications found.
                </div>
              ) : (
                filteredScanApps.map((app) => {
                  const isChecked = selectedScanApps.has(app.name);
                  return (
                    <div
                      key={app.name}
                      onClick={() => toggleSelectScanApp(app)}
                      className={`p-2.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                        isChecked
                          ? 'bg-[#0071e3]/10 dark:bg-[#0a84ff]/20 border-[#0071e3]/40'
                          : 'bg-black/[0.01] dark:bg-white/[0.02] border-black/[0.04] dark:border-white/[0.04] hover:bg-black/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                            isChecked
                              ? 'bg-[#0071e3] border-[#0071e3] text-white'
                              : 'border-black/20 dark:border-white/20'
                          }`}
                        >
                          {isChecked && <Check size={12} strokeWidth={3} />}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {app.name}
                          </div>
                          <div className="text-[10px] text-[#86868b] truncate">{app.path}</div>
                        </div>
                      </div>

                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-black/5 dark:bg-white/10 text-[#86868b]">
                        {app.type}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-black/[0.02] dark:bg-white/[0.02] border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
              <span className="text-xs text-[#86868b]">
                {selectedScanApps.size} apps selected
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowScanModal(false)}
                  className="px-4 py-2 rounded-full text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-black/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  disabled={selectedScanApps.size === 0}
                  onClick={handleAddSelectedFromScan}
                  className="px-5 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium shadow-xs disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-all"
                >
                  Add to Launcher
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
