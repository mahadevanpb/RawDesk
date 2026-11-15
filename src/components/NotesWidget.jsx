import React, { useState, useRef } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Image as ImageIcon,
  Paperclip,
  X,
  Clock
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const DEFAULT_NOTES = [
  {
    id: 'note-1',
    title: 'Product Architecture & Roadmap',
    content: `Core focus items for Desk 3.0:
• Ultra-clean Apple-inspired dashboard design
• Dynamic widgets with auto-hiding header
• Real-time system music detection & media transport
• Local-first privacy with instant offline storage`,
    images: [
      {
        id: 'img-1',
        url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
        name: 'Workspace Architecture.jpg'
      }
    ],
    updatedAt: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' })
  },
  {
    id: 'note-2',
    title: 'Design System & Moodboard',
    content: `Palette Tokens:
- Background: #F5F5F7 (Cupertino Light) / #000000 (Space Dark)
- Accent: #0071E3 (Apple Pacific Blue)
- Frosted blur: 24px backdrop with subtle 6% borders`,
    images: [
      {
        id: 'img-2',
        url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80',
        name: 'Color Moodboard.jpg'
      }
    ],
    updatedAt: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' })
  }
];

export const NotesWidget = React.memo(function NotesWidget() {
  const [notes, setNotes] = useLocalStorage('rawdesk_notes_data_v3', DEFAULT_NOTES);
  const [activeNoteId, setActiveNoteId] = useState(notes[0]?.id || 'note-1');
  const [previewImage, setPreviewImage] = useState(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  const fileInputRef = useRef(null);

  // Active note lookup
  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0] || null;

  // Create new note
  const handleCreateNote = () => {
    const newNote = {
      id: `note-${Date.now()}`,
      title: 'Untitled Note',
      content: '',
      images: [],
      updatedAt: 'Just now'
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
  };

  // Delete note
  const handleDeleteNote = (id, e) => {
    e.stopPropagation();
    const remaining = notes.filter((n) => n.id !== id);
    setNotes(remaining);
    if (activeNoteId === id && remaining.length > 0) {
      setActiveNoteId(remaining[0].id);
    }
  };

  // Update active note title
  const handleTitleChange = (val) => {
    if (!activeNote) return;
    setNotes(
      notes.map((n) =>
        n.id === activeNote.id
          ? { ...n, title: val, updatedAt: 'Just now' }
          : n
      )
    );
  };

  // Update active note text content
  const handleContentChange = (val) => {
    if (!activeNote) return;
    setNotes(
      notes.map((n) =>
        n.id === activeNote.id
          ? { ...n, content: val, updatedAt: 'Just now' }
          : n
      )
    );
  };

  // Attach local image file
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !activeNote) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newImage = {
          id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          url: event.target.result,
          name: file.name
        };
        setNotes((prevNotes) =>
          prevNotes.map((n) =>
            n.id === activeNote.id
              ? { ...n, images: [...(n.images || []), newImage], updatedAt: 'Just now' }
              : n
          )
        );
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Attach image from URL
  const handleAddImageUrl = (e) => {
    e.preventDefault();
    if (!imageUrl.trim() || !activeNote) return;

    const newImage = {
      id: `img-${Date.now()}`,
      url: imageUrl.trim(),
      name: 'Linked Image'
    };

    setNotes(
      notes.map((n) =>
        n.id === activeNote.id
          ? { ...n, images: [...(n.images || []), newImage], updatedAt: 'Just now' }
          : n
      )
    );

    setImageUrl('');
    setShowUrlInput(false);
  };

  // Delete image from note
  const handleDeleteImage = (imgId, e) => {
    e.stopPropagation();
    if (!activeNote) return;
    setNotes(
      notes.map((n) =>
        n.id === activeNote.id
          ? {
              ...n,
              images: (n.images || []).filter((img) => img.id !== imgId),
              updatedAt: 'Just now'
            }
          : n
      )
    );
  };

  // Paste image directly into note
  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items || !activeNote) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        const reader = new FileReader();
        reader.onload = (event) => {
          const newImage = {
            id: `pasted-${Date.now()}`,
            url: event.target.result,
            name: 'Pasted Screenshot'
          };
          setNotes((prev) =>
            prev.map((n) =>
              n.id === activeNote.id
                ? { ...n, images: [...(n.images || []), newImage], updatedAt: 'Just now' }
                : n
            )
          );
        };
        reader.readAsDataURL(file);
        break;
      }
    }
  };

  return (
    <div className="apple-card p-6 flex flex-col justify-between h-full transition-all">
      <div>
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08] mb-3">
          <div className="flex items-center gap-2">
            <FileText size={16} className="text-[#0071e3]" />
            <h2 className="font-semibold text-slate-900 dark:text-white text-sm tracking-tight">
              Notes
            </h2>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[#86868b] dark:text-[#a1a1a6]">
              {notes.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCreateNote}
              className="px-2.5 py-1 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium transition-all shadow-xs flex items-center gap-1 cursor-pointer"
              title="Create new note"
            >
              <Plus size={12} strokeWidth={2.5} />
              <span>New</span>
            </button>
          </div>
        </div>

        {/* Note Selector Tabs Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3 no-scrollbar">
          {notes.map((note) => {
            const isActive = note.id === activeNote?.id;
            const imgCount = note.images?.length || 0;
            return (
              <button
                key={note.id}
                onClick={() => setActiveNoteId(note.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex-shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#0071e3] text-white shadow-xs font-semibold'
                    : 'bg-black/[0.03] dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-black/[0.06]'
                }`}
              >
                <span className="truncate max-w-[120px]">{note.title || 'Untitled'}</span>
                {imgCount > 0 && (
                  <span
                    className={`text-[9px] px-1 rounded ${
                      isActive ? 'bg-white/20 text-white' : 'bg-black/10 dark:bg-white/10 text-[#86868b]'
                    }`}
                  >
                    {imgCount} 📷
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Note Editor View */}
        {activeNote ? (
          <div className="space-y-3">
            {/* Note Title Input & Actions */}
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Note Title..."
                className="flex-1 font-semibold text-sm bg-transparent border-none focus:outline-none text-slate-900 dark:text-white placeholder-[#86868b]"
              />

              <div className="flex items-center gap-1 flex-shrink-0">
                {/* File Upload Button */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  multiple
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-1.5 rounded-lg bg-black/[0.03] dark:bg-white/[0.05] hover:bg-black/[0.08] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1 text-[11px]"
                  title="Attach image from your PC or screenshot"
                >
                  <ImageIcon size={13} className="text-[#0071e3]" />
                  <span className="hidden sm:inline">Add Image</span>
                </button>

                {/* Web Image Link Toggle */}
                <button
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="p-1.5 rounded-lg bg-black/[0.03] dark:bg-white/[0.05] hover:bg-black/[0.08] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  title="Attach image via Web URL"
                >
                  <Paperclip size={13} />
                </button>

                {/* Delete Note */}
                <button
                  onClick={(e) => handleDeleteNote(activeNote.id, e)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                  title="Delete this note"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {/* URL Input Bar */}
            {showUrlInput && (
              <form onSubmit={handleAddImageUrl} className="flex items-center gap-1.5 animate-in fade-in duration-150">
                <input
                  type="url"
                  placeholder="Paste image URL (https://...)"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="flex-1 px-3 py-1 text-xs bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.08] dark:border-white/[0.08] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#0071e3] text-slate-900 dark:text-white placeholder-[#86868b]"
                />
                <button
                  type="submit"
                  className="px-3 py-1 rounded-xl bg-[#0071e3] text-white text-xs font-medium hover:bg-[#0077ed] cursor-pointer"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowUrlInput(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X size={13} />
                </button>
              </form>
            )}

            {/* Note Text Editor Body */}
            <div className="relative">
              <textarea
                value={activeNote.content}
                onChange={(e) => handleContentChange(e.target.value)}
                onPaste={handlePaste}
                placeholder="Write your note, checklists, ideas, or paste images (Ctrl+V)..."
                rows={4}
                className="w-full text-xs font-normal leading-relaxed bg-black/[0.015] dark:bg-white/[0.025] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl p-3 focus:outline-none focus:ring-1 focus:ring-[#0071e3] text-slate-800 dark:text-slate-200 resize-none placeholder-[#86868b]"
              />
            </div>

            {/* Attached Images Gallery */}
            {activeNote.images && activeNote.images.length > 0 && (
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#86868b] dark:text-[#a1a1a6] mb-1.5 flex items-center justify-between">
                  <span>Attached Images ({activeNote.images.length})</span>
                  <span className="text-[9px] font-normal lowercase">click to expand</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {activeNote.images.map((img) => (
                    <div
                      key={img.id}
                      onClick={() => setPreviewImage(img)}
                      className="group relative h-20 rounded-xl overflow-hidden border border-black/[0.06] dark:border-white/[0.08] cursor-pointer bg-black/5"
                    >
                      <img
                        src={img.url}
                        alt={img.name || 'Attachment'}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between p-1.5">
                        <span className="text-[10px] text-white truncate max-w-[70px]">
                          {img.name || 'Image'}
                        </span>
                        <button
                          onClick={(e) => handleDeleteImage(img.id, e)}
                          className="p-1 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors"
                          title="Remove image"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-10 text-xs text-[#86868b]">
            No notes found. Click "New" to write your first note.
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between text-[11px] text-[#86868b] dark:text-[#a1a1a6] mt-2">
        <span className="flex items-center gap-1">
          <Clock size={11} />
          <span>Edited {activeNote?.updatedAt || 'Recently'}</span>
        </span>
        <span className="text-[10px]">Pasting screenshots (Ctrl+V) supported</span>
      </div>

      {/* Lightbox Image Preview Modal */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/75 backdrop-blur-md animate-in fade-in duration-150 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl max-h-[85vh] bg-black/90 rounded-3xl overflow-hidden shadow-2xl p-2 flex flex-col items-center"
          >
            <img
              src={previewImage.url}
              alt={previewImage.name || 'Preview'}
              className="max-h-[75vh] w-auto object-contain rounded-2xl"
            />
            <div className="flex items-center justify-between w-full px-4 pt-3 pb-1 text-white text-xs">
              <span className="truncate">{previewImage.name || 'Attached Image'}</span>
              <button
                onClick={() => setPreviewImage(null)}
                className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
