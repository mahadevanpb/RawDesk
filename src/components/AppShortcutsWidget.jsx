import React, { useState } from 'react';
import { 
  ExternalLink, 
  Plus, 
  Trash2, 
  Sparkles, 
  Bot, 
  Layers, 
  FileText, 
  GitBranch, 
  CheckCircle2, 
  Zap,
  LayoutGrid,
  Terminal
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const DEFAULT_SHORTCUTS = [
  {
    id: 'antigravity',
    name: 'ANTIGRAVITY',
    category: 'AGENTIC IDE',
    protocol: 'antigravity://',
    command: 'agy || code',
    url: 'https://antigravity.google',
    color: 'bg-[#ffe600] text-black border-black',
    accentColor: '#ffe600',
    iconName: 'Sparkles',
    desc: 'DeepMind Agentic Environment'
  },
  {
    id: 'claude',
    name: 'CLAUDE',
    category: 'AI DESKTOP',
    protocol: 'claude://',
    command: 'claude',
    url: 'https://claude.ai',
    color: 'bg-[#ff7e67] text-white border-black',
    accentColor: '#ff7e67',
    iconName: 'Bot',
    desc: 'Anthropic AI Desktop / Assistant'
  },
  {
    id: 'chatgpt',
    name: 'CHATGPT',
    category: 'AI DESKTOP',
    protocol: 'chatgpt://',
    command: 'chatgpt',
    url: 'https://chatgpt.com',
    color: 'bg-[#10a37f] text-white border-black',
    accentColor: '#10a37f',
    iconName: 'Zap',
    desc: 'OpenAI Reasoning Client'
  },
  {
    id: 'notion',
    name: 'NOTION',
    category: 'WINDOWS APP',
    protocol: 'notion://',
    command: 'notion',
    url: 'https://notion.so',
    color: 'bg-[#ffffff] text-black border-black',
    accentColor: '#ffffff',
    iconName: 'FileText',
    desc: 'Notion Desktop App / Docs'
  },
  {
    id: 'figma',
    name: 'FIGMA',
    category: 'WINDOWS APP',
    protocol: 'figma://',
    command: 'figma',
    url: 'https://figma.com',
    color: 'bg-[#a259ff] text-white border-black',
    accentColor: '#a259ff',
    iconName: 'Layers',
    desc: 'Figma Desktop App / UI'
  },
  {
    id: 'vscode',
    name: 'VS CODE',
    category: 'WINDOWS APP',
    protocol: 'vscode://',
    command: 'code',
    url: 'https://code.visualstudio.com',
    color: 'bg-[#007acc] text-white border-black',
    accentColor: '#007acc',
    iconName: 'GitBranch',
    desc: 'Visual Studio Code IDE'
  },
  {
    id: 'linear',
    name: 'LINEAR',
    category: 'WINDOWS APP',
    protocol: 'linear://',
    command: 'linear',
    url: 'https://linear.app',
    color: 'bg-[#5e6ad2] text-white border-black',
    accentColor: '#5e6ad2',
    iconName: 'CheckCircle2',
    desc: 'Linear Desktop Issue Tracker'
  },
  {
    id: 'terminal',
    name: 'TERMINAL',
    category: 'SYSTEM APP',
    protocol: '',
    command: 'wt || powershell',
    url: 'https://github.com',
    color: 'bg-[#24292f] text-white border-black',
    accentColor: '#24292f',
    iconName: 'Terminal',
    desc: 'Windows Terminal / Shell'
  }
];

export function AppShortcutsWidget() {
  const [shortcuts, setShortcuts] = useLocalStorage('rawdesk_app_shortcuts_v2', DEFAULT_SHORTCUTS);
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState('');

  const handleLaunch = (shortcut) => {
    if (window.desktopAPI?.launchApp) {
      window.desktopAPI.launchApp({
        protocol: shortcut.protocol,
        command: shortcut.command,
        fallbackUrl: shortcut.url
      });
    } else if (window.desktopAPI?.openUrl) {
      window.desktopAPI.openUrl(shortcut.url);
    } else {
      window.open(shortcut.url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleAddShortcut = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newUrl.trim()) return;

    let formattedUrl = newUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl) && !/^[a-z]+:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    const newShortcut = {
      id: `custom-${Date.now()}`,
      name: newName.trim().toUpperCase(),
      category: newCategory.trim().toUpperCase() || 'CUSTOM APP',
      url: formattedUrl,
      color: 'bg-[#4deeea] text-black border-black',
      accentColor: '#4deeea',
      iconName: 'ExternalLink',
      desc: 'Custom Operator Gateway'
    };

    setShortcuts([...shortcuts, newShortcut]);
    setNewName('');
    setNewUrl('');
    setNewCategory('');
    setIsAdding(false);
  };

  const handleDeleteShortcut = (id, e) => {
    e.stopPropagation();
    setShortcuts(shortcuts.filter(s => s.id !== id));
  };

  const renderIcon = (iconName, size = 18) => {
    switch (iconName) {
      case 'Sparkles': return <Sparkles size={size} className="stroke-[2.5]" />;
      case 'Bot': return <Bot size={size} className="stroke-[2.5]" />;
      case 'Zap': return <Zap size={size} className="stroke-[2.5]" />;
      case 'FileText': return <FileText size={size} className="stroke-[2.5]" />;
      case 'Layers': return <Layers size={size} className="stroke-[2.5]" />;
      case 'GitBranch': return <GitBranch size={size} className="stroke-[2.5]" />;
      case 'CheckCircle2': return <CheckCircle2 size={size} className="stroke-[2.5]" />;
      case 'Terminal': return <Terminal size={size} className="stroke-[2.5]" />;
      default: return <ExternalLink size={size} className="stroke-[2.5]" />;
    }
  };

  return (
    <div className="brutal-card bg-white p-6 flex flex-col justify-between h-full">
      <div>
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-black mb-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-[#ffe600] border-2 border-black" />
            <h2 className="font-mono font-black text-sm uppercase tracking-wider text-black flex items-center gap-1.5">
              <LayoutGrid size={16} className="stroke-[3]" />
              COMMAND LAUNCHPAD // APPS
            </h2>
          </div>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="skeuo-btn text-[11px] font-mono font-black px-2.5 py-1 bg-black text-[#ffe600] flex items-center gap-1 cursor-pointer"
          >
            <Plus size={13} className="stroke-[3]" />
            <span>{isAdding ? 'CANCEL' : 'ADD LINK'}</span>
          </button>
        </div>

        {/* Add Shortcut Form */}
        {isAdding && (
          <form onSubmit={handleAddShortcut} className="mb-4 p-3 bg-[#f8f6f0] border-2 border-black shadow-[3px_3px_0px_#000]">
            <div className="font-mono font-black text-[10px] uppercase text-black/70 mb-2">
              CONFIGURE CUSTOM GATEWAY
            </div>
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="APP NAME (e.g. SLACK)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="font-mono text-xs px-2.5 py-1.5 border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-black"
                  required
                />
                <input
                  type="text"
                  placeholder="CATEGORY (e.g. COMMS)"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="font-mono text-xs px-2.5 py-1.5 border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
              <input
                type="text"
                placeholder="TARGET URL, PROTOCOL OR COMMAND (e.g. slack:// or https://slack.com)"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="font-mono text-xs px-2.5 py-1.5 border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
              <button
                type="submit"
                className="skeuo-btn text-xs font-mono font-black py-1.5 bg-[#ffe600] text-black flex items-center justify-center gap-1 mt-1 cursor-pointer"
              >
                <Plus size={14} className="stroke-[3]" />
                REGISTER SHORTCUT
              </button>
            </div>
          </form>
        )}

        {/* Shortcuts Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 gap-2.5">
          {shortcuts.map((shortcut) => (
            <div
              key={shortcut.id}
              onClick={() => handleLaunch(shortcut)}
              className="group relative cursor-pointer border-2 border-black bg-white hover:bg-neutral-50 p-2.5 transition-all shadow-[2px_2px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#000] flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-1 mb-2">
                <div className={`p-1.5 border-2 border-black ${shortcut.color} shadow-[1px_1px_0px_#000]`}>
                  {renderIcon(shortcut.iconName, 16)}
                </div>
                <div className="flex items-center gap-1">
                  <ExternalLink size={12} className="text-black/40 group-hover:text-black group-hover:stroke-[3] transition-all" />
                  {shortcut.id.startsWith('custom-') && (
                    <button
                      onClick={(e) => handleDeleteShortcut(shortcut.id, e)}
                      className="text-black/30 hover:text-red-600 p-0.5"
                      title="Remove Shortcut"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <div className="font-mono text-[9px] font-bold text-black/50 tracking-wider uppercase truncate">
                  {shortcut.category}
                </div>
                <div className="font-mono font-black text-xs text-black tracking-tight group-hover:underline flex items-center justify-between">
                  <span className="truncate">{shortcut.name}</span>
                </div>
                {shortcut.desc && (
                  <div className="text-[10px] text-black/60 font-sans line-clamp-1 mt-0.5">
                    {shortcut.desc}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Info Strip */}
      <div className="mt-4 pt-3 border-t-2 border-dashed border-black/30 flex items-center justify-between text-[10px] font-mono text-black/70">
        <span className="font-bold flex items-center gap-1">
          <Zap size={11} className="text-[#ff5252] fill-[#ff5252]" />
          ONE-TAP DESKTOP EXECUTION
        </span>
        <span className="bg-black/5 px-1.5 py-0.5 border border-black/20 font-black">
          {shortcuts.length} APPS
        </span>
      </div>
    </div>
  );
}
