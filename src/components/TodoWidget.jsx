import React, { useState } from 'react';
import { Plus, Trash2, CheckSquare, Square, Check, Edit2, X, ChevronDown } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const PRIORITIES = {
  high: { label: 'CRITICAL', bg: 'bg-[#ff5252] text-white', dot: 'bg-[#ff5252]', short: 'CRIT' },
  medium: { label: 'STANDARD', bg: 'bg-[#ffe600] text-black', dot: 'bg-[#ffe600]', short: 'STD' },
  low: { label: 'LOW PRIO', bg: 'bg-[#4deeea] text-black', dot: 'bg-[#4deeea]', short: 'LOW' }
};

export function TodoWidget() {
  const [todos, setTodos] = useLocalStorage('rawdesk_todos', [
    { id: '1', text: 'DEPLOY SYSTEM REFACTOR', completed: false, priority: 'high' },
    { id: '2', text: 'RUN 25M DEEP SPRINT', completed: true, priority: 'medium' },
    { id: '3', text: 'HYDRATION PROTOCOL CHECK', completed: false, priority: 'low' },
  ]);

  const [inputText, setInputText] = useState('');
  const [priority, setPriority] = useState('medium');
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newTodo = {
      id: Date.now().toString(),
      text: inputText.trim().toUpperCase(),
      completed: false,
      priority,
    };

    setTodos([newTodo, ...todos]);
    setInputText('');
  };

  const toggleTodo = (id) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const startEdit = (todo, e) => {
    e.stopPropagation();
    setEditingId(todo.id);
    setEditingText(todo.text);
  };

  const saveEdit = (id) => {
    if (!editingText.trim()) return;
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, text: editingText.trim().toUpperCase() } : todo
      )
    );
    setEditingId(null);
    setEditingText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className="brutal-card bg-white p-6 flex flex-col justify-between h-full">
      <div>
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-[#74ee15] border border-black inline-block" />
            <h2 className="font-mono font-black text-black text-sm tracking-wider uppercase">
              TASK MANIFEST
            </h2>
          </div>

          <div className="font-mono text-xs font-black bg-black text-white px-2 py-0.5 border border-black">
            {completedCount}/{todos.length} RESOLVED
          </div>
        </div>

        {/* Input Formulation */}
        <form onSubmit={handleAdd} className="mt-4 flex flex-col gap-2">
          <div className="flex items-stretch gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="INPUT DIRECTIVE..."
              className="w-full bg-[#fdfaf4] px-3 py-2 text-xs font-mono font-bold text-black uppercase placeholder-black/50 border-2 border-black focus:outline-none shadow-[3px_3px_0px_#000]"
            />

            {/* Custom Neo-Brutalist Priority Dropdown */}
            <div className="relative flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsPriorityOpen(!isPriorityOpen)}
                className="h-full bg-white text-xs font-mono font-black px-2.5 py-1.5 border-2 border-black shadow-[3px_3px_0px_#000] cursor-pointer flex items-center gap-1.5 hover:bg-[#f4ebd9] transition-colors"
                title="Select Priority"
              >
                <span className={`w-2.5 h-2.5 rounded-full border border-black ${PRIORITIES[priority]?.dot}`} />
                <span className="text-black font-black">{PRIORITIES[priority]?.short}</span>
                <ChevronDown size={13} className={`stroke-[3] text-black transition-transform ${isPriorityOpen ? 'rotate-180' : ''}`} />
              </button>

              {isPriorityOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-32 bg-white border-2 border-black shadow-[4px_4px_0px_#000] z-50 p-1 flex flex-col gap-1">
                  {Object.entries(PRIORITIES).map(([key, item]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setPriority(key);
                        setIsPriorityOpen(false);
                      }}
                      className={`w-full text-left font-mono font-black text-xs px-2 py-1.5 border border-black flex items-center gap-2 cursor-pointer transition-colors ${
                        priority === key
                          ? 'bg-black text-white'
                          : 'bg-white text-black hover:bg-[#ffe600]'
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full border border-black ${item.dot}`} />
                      <span>{item.short} // {item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={!inputText.trim()}
              className="skeuo-btn bg-[#ff5252] text-white px-4 py-2 disabled:opacity-50 cursor-pointer"
            >
              <Plus size={16} className="stroke-[3]" />
            </button>
          </div>
        </form>

        {/* Filter Switcher */}
        <div className="flex items-center gap-2 my-4">
          {['all', 'active', 'completed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`skeuo-btn px-2.5 py-1 text-[11px] font-mono font-black uppercase cursor-pointer ${
                filter === tab
                  ? 'bg-black text-white shadow-[0px_0px_0px_#000] translate-x-[1px] translate-y-[1px]'
                  : 'bg-white text-black hover:bg-[#f4ebd9]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Task List */}
        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-8 font-mono text-xs font-bold text-black/40 border-2 border-dashed border-black/20">
              NO DIRECTIVES ON QUEUE
            </div>
          ) : (
            filteredTodos.map((todo) => {
              const pStyle = PRIORITIES[todo.priority] || PRIORITIES.medium;
              const isEditing = editingId === todo.id;

              return (
                <div
                  key={todo.id}
                  onClick={() => !isEditing && toggleTodo(todo.id)}
                  className={`p-3 border-2 border-black flex items-start justify-between transition-all cursor-pointer ${
                    todo.completed
                      ? 'bg-[#e5e5dc] text-black/50'
                      : 'bg-white shadow-[3px_3px_0px_#000] hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0 pr-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTodo(todo.id);
                      }}
                      className="cursor-pointer text-black mt-0.5 flex-shrink-0"
                    >
                      {todo.completed ? (
                        <CheckSquare size={18} className="stroke-[3]" />
                      ) : (
                        <Square size={18} className="stroke-[3]" />
                      )}
                    </button>

                    {isEditing ? (
                      <div className="flex items-center gap-1.5 w-full" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit(todo.id);
                            if (e.key === 'Escape') cancelEdit();
                          }}
                          autoFocus
                          className="w-full bg-white px-2 py-1 text-xs font-mono font-black border-2 border-black focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(todo.id)}
                          className="p-1 bg-[#74ee15] text-black border border-black hover:bg-[#62cb11]"
                          title="Save Directive"
                        >
                          <Check size={14} className="stroke-[3]" />
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="p-1 bg-white text-black border border-black hover:bg-neutral-200"
                          title="Cancel"
                        >
                          <X size={14} className="stroke-[3]" />
                        </button>
                      </div>
                    ) : (
                      <span className={`font-mono text-xs font-black break-words leading-relaxed select-none ${
                        todo.completed ? 'line-through text-black/50' : 'text-black'
                      }`}>
                        {todo.text}
                      </span>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-1.5 ml-2 flex-shrink-0 mt-0.5">
                      <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 border border-black ${pStyle.bg}`}>
                        {pStyle.label}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => startEdit(todo, e)}
                        className="p-1 hover:bg-[#ffe600] text-black border border-transparent hover:border-black transition-colors"
                        title="Edit Directive"
                      >
                        <Edit2 size={13} className="stroke-[2.5]" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteTodo(todo.id);
                        }}
                        className="p-1 hover:bg-[#ff5252] hover:text-white border border-transparent hover:border-black transition-colors"
                        title="Purge Task"
                      >
                        <Trash2 size={13} className="stroke-[2.5]" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
