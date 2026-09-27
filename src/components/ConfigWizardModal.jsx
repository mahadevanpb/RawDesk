import React, { useState } from 'react';
import { X, Plus, Trash2, Sliders, Check, FolderOpen } from 'lucide-react';

export function ConfigWizardModal({ isOpen, onClose, config, onSave, widgetConfig, onSaveWidgets }) {
  if (!isOpen) return null;

  const [name, setName] = useState(config.name || '');
  const [nickname, setNickname] = useState(config.nickname || '');
  const [images, setImages] = useState(
    config.images && config.images.length > 0
      ? [...config.images]
      : [
          'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
        ]
  );
  const [newImageUrl, setNewImageUrl] = useState('');

  const handleSelectFolder = async () => {
    if (window.desktopAPI && window.desktopAPI.selectPhotoFolder) {
      const res = await window.desktopAPI.selectPhotoFolder();
      if (!res.canceled && res.images && res.images.length > 0) {
        setImages(res.images.slice(0, 10));
      } else if (res.images && res.images.length === 0) {
        alert("No supported images (.jpg, .png, .webp, .gif) were found in that folder.");
      }
    } else {
      const input = document.createElement('input');
      input.type = 'file';
      input.webkitdirectory = true;
      input.onchange = (e) => {
        const files = Array.from(e.target.files);
        const imgFiles = files.filter(f => f.type.startsWith('image/'));
        if (imgFiles.length > 0) {
          const blobUrls = imgFiles.slice(0, 10).map(f => URL.createObjectURL(f));
          setImages(blobUrls);
        }
      };
      input.click();
    }
  };

  const handleAddImage = (e) => {
    e.preventDefault();
    if (!newImageUrl.trim()) return;
    if (images.length >= 10) {
      alert("Maximum 10 images allowed.");
      return;
    }
    setImages([...images, newImageUrl.trim()]);
    setNewImageUrl('');
  };

  const handleRemoveImage = (indexToRemove) => {
    if (images.length <= 1) {
      alert("Keep at least 1 image for the photo frame.");
      return;
    }
    setImages(images.filter((_, i) => i !== indexToRemove));
  };

  const handleSave = () => {
    onSave({
      name: name.trim(),
      nickname: nickname.trim(),
      images: images.filter(img => img.trim().length > 0)
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="brutal-card bg-white w-full max-w-2xl max-h-[90vh] flex flex-col justify-between overflow-hidden shadow-[12px_12px_0px_#000]">
        {/* Modal Window Header */}
        <div className="bg-[#ffe600] p-4 border-b-4 border-black flex items-center justify-between text-black">
          <div className="flex items-center gap-2 font-mono font-black uppercase text-sm text-black">
            <Sliders size={18} className="stroke-[3] text-black" />
            <span className="text-black">SYS_CONFIG_WIZARD // PROTOCOL 01</span>
          </div>
          <button
            onClick={onClose}
            className="skeuo-btn p-1 bg-white text-black hover:bg-[#ff5252] hover:text-white transition-colors"
          >
            <X size={16} className="stroke-[3]" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 font-mono text-black bg-white">
          {/* Identity Section */}
          <div className="space-y-4">
            <div className="text-xs font-black uppercase tracking-wider bg-black text-[#ffe600] px-2 py-1 inline-block border border-black shadow-[2px_2px_0px_#000]">
              01 // OPERATOR IDENTITY
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase mb-1.5 text-black tracking-wider">
                  FULL OPERATOR NAME:
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Neo or Operator"
                  className="w-full bg-[#fdfaf4] border-2 border-black p-2.5 text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000] focus:outline-none placeholder:text-neutral-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase mb-1.5 text-black tracking-wider">
                  CALLSIGN / NICKNAME:
                </label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g. Ghost or Navigator"
                  className="w-full bg-[#fdfaf4] border-2 border-black p-2.5 text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000] focus:outline-none placeholder:text-neutral-500"
                />
              </div>
            </div>
          </div>

          {/* Image Stream Configuration */}
          <div className="space-y-4 pt-4 border-t-2 border-black">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-black uppercase tracking-wider bg-black text-[#ffe600] px-2 py-1 inline-block border border-black shadow-[2px_2px_0px_#000]">
                02 // PHOTO WIDGET REEL ({images.length}/10)
              </div>

              <button
                type="button"
                onClick={handleSelectFolder}
                className="skeuo-btn bg-[#ffe600] text-black text-xs px-2.5 py-1 flex items-center gap-1.5 font-black"
              >
                <FolderOpen size={14} className="stroke-[3]" />
                <span>IMPORT DIRECTORY FOLDER</span>
              </button>
            </div>

            {/* Add Image Input */}
            <form onSubmit={handleAddImage} className="flex gap-2">
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="PASTE IMAGE URL OR LOCAL FILE PATH..."
                className="w-full bg-[#fdfaf4] border-2 border-black p-2 text-xs font-black uppercase text-black shadow-[3px_3px_0px_#000] focus:outline-none placeholder:text-neutral-500"
              />
              <button
                type="submit"
                disabled={!newImageUrl.trim() || images.length >= 10}
                className="skeuo-btn bg-[#4deeea] text-black font-black px-4 text-xs flex items-center gap-1 flex-shrink-0 disabled:opacity-40"
              >
                <Plus size={14} className="stroke-[3]" />
                <span>LOAD</span>
              </button>
            </form>

            {/* Image Preview Reel */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-2">
              {images.map((url, idx) => (
                <div
                  key={idx}
                  className="relative group border-2 border-black bg-black aspect-square overflow-hidden shadow-[3px_3px_0px_#000]"
                >
                  <img
                    src={url}
                    alt={`Reel ${idx + 1}`}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-200"
                  />
                  <div className="absolute top-1 left-1 bg-black text-white text-[9px] font-black px-1 border border-white">
                    0{idx + 1}
                  </div>
                  <button
                    onClick={() => handleRemoveImage(idx)}
                    title="Remove image"
                    className="absolute bottom-1 right-1 p-1 bg-[#ff5252] text-white border border-black opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                  >
                    <Trash2 size={12} className="stroke-[2.5]" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Widget Layout & Visibility Configuration */}
          {widgetConfig && onSaveWidgets && (
            <div className="space-y-4 pt-4 border-t-2 border-black">
              <div className="flex items-center justify-between">
                <div className="text-xs font-black uppercase tracking-wider bg-black text-[#ffe600] px-2 py-1 inline-block border border-black shadow-[2px_2px_0px_#000]">
                  03 // WIDGET MATRIX & VISIBILITY ({widgetConfig.filter(w => w.visible).length}/{widgetConfig.length} ACTIVE)
                </div>
                <div className="text-[10px] text-black/60 font-black">
                  REORDER & TOGGLE VISIBILITY
                </div>
              </div>

              <div className="space-y-2">
                {widgetConfig.map((widget, idx) => (
                  <div
                    key={widget.id}
                    className={`p-3 border-2 border-black flex items-center justify-between transition-all ${
                      widget.visible
                        ? 'bg-white shadow-[3px_3px_0px_#000]'
                        : 'bg-neutral-100 opacity-60'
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
                        <div className="text-xs font-black uppercase tracking-tight text-black">
                          {widget.title}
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
                        className="p-1 border border-black bg-white hover:bg-[#ffe600] disabled:opacity-30 disabled:hover:bg-white text-xs font-black font-mono transition-colors"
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
                        className="p-1 border border-black bg-white hover:bg-[#ffe600] disabled:opacity-30 disabled:hover:bg-white text-xs font-black font-mono transition-colors"
                        title="Move Down"
                      >
                        ▼
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Action Controls */}
        <div className="p-4 bg-[#f4ebd9] border-t-4 border-black flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="skeuo-btn bg-white text-black px-5 py-2.5 text-xs cursor-pointer"
          >
            CLOSE
          </button>
          <button
            onClick={handleSave}
            className="skeuo-btn bg-[#ff5252] text-white px-6 py-2.5 text-xs flex items-center gap-2 cursor-pointer"
          >
            <Check size={16} className="stroke-[3]" />
            <span>SAVE CONFIGURATION</span>
          </button>
        </div>
      </div>
    </div>
  );
}
