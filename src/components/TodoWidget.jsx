import React, { useState, useRef, useEffect } from 'react';
import { Check, Plus, Trash2, Edit2, X, ChevronDown, CheckCircle2 } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const INITIAL_TODOS = [
  { id: '1', text: 'Deploy system architecture refactor', completed: false, priority: 'high', due: 'Today' },
  { id: '2', text: 'Complete 25m deep focus sprint', completed: true, priority: 'medium', due: 'Completed' },
  { id: '3', text: 'Review component spec & tokens', completed: false, priority: 'low', due: 'Tomorrow' }
];

const PRIORITIES = {
  high: { label: 'High', color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20', dot: 'bg-rose-500' },
  medium: { label: 'Medium', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20', dot: 'bg-amber-500' },
  low: { label: 'Low', color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20', dot: 'bg-blue-500' }
};

export const TodoWidget = React.memo(function TodoWidget() {
  const [todos, setTodos] = useLocalStorage('rawdesk_todos_v3', INITIAL_TODOS);
  const [inputText, setInputText] = useState('');
  const [priority, setPriority] = useState('medium');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);

  const priorityRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (priorityRef.current && !priorityRef.current.contains(event.target)) {
        setIsPriorityOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newTodo = {
      id: Date.now().toString(),
      text: inputText.trim(),
      completed: false,
      priority,
      due: 'Today'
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

  const startEditing = (todo) => {
    setEditingId(todo.id);
    setEditingText(todo.text);
  };

  const saveEditing = (id) => {
    if (editingText.trim()) {
      setTodos(
        todos.map((todo) =>
          todo.id === id ? { ...todo, text: editingText.trim() } : todo
        )
      );
    }
    setEditingId(null);
  };

  const completedCount = todos.filter((t) => t.completed).length;
  const activeCount = todos.length - completedCount;

  const filteredTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  return (
    <div className="apple-card p-6 flex flex-col justify-between h-full transition-all">
      <div>
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08] mb-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-[#0071e3]" />
            <h2 className="font-semibold text-slate-900 dark:text-white text-sm tracking-tight">
              Tasks
            </h2>
          </div>

          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-slate-600 dark:text-slate-300">
            {completedCount} of {todos.length} done
          </span>
        </div>

        {/* Input Add Field */}
        <form onSubmit={handleAdd} className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Add a new task..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-black/[0.08] dark:border-white/10 bg-black/[0.02] dark:bg-black/20 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40"
            />
          </div>

          {/* Priority Dropdown */}
          <div className="relative" ref={priorityRef}>
            <button
              type="button"
              onClick={() => setIsPriorityOpen(!isPriorityOpen)}
              className="h-full px-3 text-xs font-medium rounded-xl border border-black/[0.08] dark:border-white/10 bg-black/[0.02] dark:bg-black/20 flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:bg-black/[0.04] dark:hover:bg-white/10 cursor-pointer"
            >
              <span className={`w-2 h-2 rounded-full ${PRIORITIES[priority].dot}`} />
              <span>{PRIORITIES[priority].label}</span>
              <ChevronDown size={12} />
            </button>

            {isPriorityOpen && (
              <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-[#2c2c2e] border border-black/[0.08] dark:border-white/10 shadow-lg rounded-xl p-1 z-30 animate-in fade-in duration-100">
                {Object.entries(PRIORITIES).map(([key, val]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setPriority(key);
                      setIsPriorityOpen(false);
                    }}
                    className="w-full text-left text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-2 hover:bg-black/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 font-medium cursor-pointer"
                  >
                    <span className={`w-2 h-2 rounded-full ${val.dot}`} />
                    <span>{val.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl bg-[#0071e3] text-white hover:bg-[#0077ed] transition-colors flex items-center justify-center cursor-pointer shadow-sm active:scale-95"
            title="Add reminder"
          >
            <Plus size={15} strokeWidth={2.5} />
          </button>
        </form>

        {/* Filter Segmented Control */}
        <div className="flex p-1 bg-black/[0.04] dark:bg-white/[0.06] rounded-full mb-3 gap-1">
          {[
            { id: 'all', label: `All (${todos.length})` },
            { id: 'active', label: `Active (${activeCount})` },
            { id: 'completed', label: `Done (${completedCount})` }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex-1 py-1 text-center text-xs font-medium rounded-full transition-all cursor-pointer ${
                filter === f.id
                  ? 'bg-white dark:bg-white/20 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Tasks List */}
        <div className="space-y-1.5 flex-1 max-h-[580px] overflow-y-auto pr-1">
          {filteredTodos.map((todo) => (
            <div
              key={todo.id}
              className={`p-2.5 rounded-xl border border-black/[0.04] dark:border-white/[0.06] transition-all flex items-center justify-between group ${
                todo.completed
                  ? 'bg-black/[0.01] dark:bg-white/[0.01] opacity-60'
                  : 'bg-black/[0.02] dark:bg-white/[0.03] hover:bg-black/[0.03] dark:hover:bg-white/[0.05] shadow-xs'
              }`}
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-0 mr-2">
                {/* Apple Style Circle Checkbox */}
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${
                    todo.completed
                      ? 'bg-[#0071e3] border-[#0071e3] text-white'
                      : 'border-slate-300 dark:border-white/30 hover:border-[#0071e3]'
                  }`}
                >
                  {todo.completed && <Check size={11} strokeWidth={3} />}
                </button>

                {editingId === todo.id ? (
                  <div className="flex items-center gap-1.5 flex-1">
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="text-xs px-2 py-1 rounded-lg border border-black/10 dark:border-white/20 bg-white dark:bg-black/30 flex-1 focus:outline-none focus:ring-1 focus:ring-[#0071e3]"
                      autoFocus
                    />
                    <button
                      onClick={() => saveEditing(todo.id)}
                      className="p-1 text-[#34c759] hover:bg-emerald-50 dark:hover:bg-white/10 rounded cursor-pointer"
                    >
                      <Check size={12} strokeWidth={2.5} />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 rounded cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <span
                    onClick={() => toggleTodo(todo.id)}
                    className={`text-xs cursor-pointer select-none truncate font-medium ${
                      todo.completed
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {todo.text}
                  </span>
                )}
              </div>

              {/* Actions & Priority Dot */}
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${PRIORITIES[todo.priority]?.color || PRIORITIES.medium.color}`}>
                  {PRIORITIES[todo.priority]?.label || 'Medium'}
                </span>

                <button
                  onClick={() => startEditing(todo)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-opacity cursor-pointer"
                  title="Edit"
                >
                  <Edit2 size={12} />
                </button>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 transition-opacity cursor-pointer"
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}

          {filteredTodos.length === 0 && (
            <div className="py-6 text-center text-xs text-[#86868b]">
              No tasks in this category
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between text-[11px] text-[#86868b] dark:text-[#a1a1a6]">
        <span>To-Do</span>
        <span>{activeCount} remaining</span>
      </div>
    </div>
  );
});
