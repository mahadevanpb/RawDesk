import React, { useState } from 'react';
import { X, Plus, Trash2, Sliders, FolderOpen, User, Image as ImageIcon } from 'lucide-react';

function ConfigWizardModalContent({ onClose, config, onSave }) {
  const [name, setName] = useState(config?.name || '');
  const [nickname, setNickname] = useState(config?.nickname || '');
  const [images, setImages] = useState(
    config?.images && config.images.length > 0
      ? [...config.images]
      : [
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white/95 dark:bg-[#1e1e20]/95 backdrop-blur-2xl w-full max-w-2xl max-h-[88vh] rounded-[28px] border border-black/10 dark:border-white/10 shadow-2xl flex flex-col justify-between overflow-hidden transition-all">
        {/* Modal Window Header */}
        <div className="px-6 py-5 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0071e3]/10 dark:bg-[#0a84ff]/20 text-[#0071e3] dark:text-[#0a84ff] flex items-center justify-center">
              <Sliders size={18} strokeWidth={2.2} />
            </div>
            <div>
              <h2 className="text-[17px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-tight">
                Settings
              </h2>
              <p className="text-xs text-[#86868b] dark:text-[#a1a1a6]">
                Personalize your profile and wallpapers
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center justify-center transition-colors cursor-pointer"
            title="Close"
          >
            <X size={15} strokeWidth={2.5} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Section 1: Profile Customization */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <User size={15} className="text-[#0071e3]" />
              <h3 className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                User Profile
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#86868b] dark:text-[#a1a1a6] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 text-[#1d1d1f] dark:text-[#f5f5f7] focus:outline-none focus:ring-2 focus:ring-[#0071e3]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#86868b] dark:text-[#a1a1a6] mb-1">
                  Station Subtitle
                </label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g. Focus"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 text-[#1d1d1f] dark:text-[#f5f5f7] focus:outline-none focus:ring-2 focus:ring-[#0071e3]"
                />
              </div>
            </div>
          </div>

          <div className="h-px bg-black/[0.06] dark:bg-white/[0.08]" />

          {/* Section 2: Photo Reel & Wallpapers */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ImageIcon size={15} className="text-[#0071e3]" />
                <h3 className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                  Photo Reel & Wallpapers
                </h3>
              </div>
              <button
                onClick={handleSelectFolder}
                className="text-xs font-medium px-3 py-1 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/15 transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Pick local folder of pictures from your PC"
              >
                <FolderOpen size={13} />
                <span>Select PC Folder</span>
              </button>
            </div>

            {/* Current Images Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-3">
              {images.map((imgUrl, idx) => (
                <div key={idx} className="relative group/thumb rounded-xl overflow-hidden aspect-video bg-black/10">
                  <img
                    src={imgUrl}
                    alt={`Preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600/90 text-white flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity cursor-pointer shadow-sm"
                    title="Remove Image"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Image by URL form */}
            <form onSubmit={handleAddImage} className="flex gap-2">
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Paste web image URL (Unsplash, direct link...)"
                className="flex-1 text-xs px-3.5 py-2 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 text-[#1d1d1f] dark:text-[#f5f5f7] focus:outline-none focus:ring-2 focus:ring-[#0071e3]"
              />
              <button
                type="submit"
                disabled={!newImageUrl.trim() || images.length >= 10}
                className="px-3.5 py-2 rounded-xl bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-40 text-white text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus size={13} strokeWidth={2.5} />
                <span>Add</span>
              </button>
            </form>
          </div>
        </div>

        {/* Modal Window Footer */}
        <div className="px-6 py-4 bg-black/[0.02] dark:bg-white/[0.02] border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-[#1d1d1f] dark:text-[#f5f5f7] text-xs font-medium transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

export function ConfigWizardModal({ isOpen, onClose, config, onSave }) {
  if (!isOpen) return null;
  return <ConfigWizardModalContent onClose={onClose} config={config} onSave={onSave} />;
}
