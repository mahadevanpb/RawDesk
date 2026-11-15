import React, { useState, useEffect } from 'react';
import {
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Sparkles,
  Play,
  Pause
} from 'lucide-react';

const FALLBACK_GRADIENTS = [
  {
    name: 'Sequoia Glow',
    gradient: 'from-amber-600 via-rose-700 to-indigo-950',
    subtitle: 'High Sierra Dawn'
  },
  {
    name: 'Cupertino Studio',
    gradient: 'from-sky-500 via-blue-700 to-slate-950',
    subtitle: 'Silicon Horizon'
  },
  {
    name: 'Sonoma Twilight',
    gradient: 'from-purple-600 via-pink-700 to-amber-900',
    subtitle: 'Pacific Coastline'
  },
  {
    name: 'Pro Space Titanium',
    gradient: 'from-neutral-700 via-neutral-900 to-black',
    subtitle: 'Deep Space Studio'
  }
];

export const PhotoWidget = React.memo(function PhotoWidget({ images = [], onFolderSelected }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isSlideshow, setIsSlideshow] = useState(true); // Enabled by default as requested!
  const slideIntervalMs = 6000; // 6 seconds per slide
  const [imgError, setImgError] = useState(false);
  const [fade, setFade] = useState(true);

  const defaultImages = [
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=75",
    "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=75",
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=75",
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=75",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=75"
  ];

  const activeReel = images && images.length > 0 ? images : defaultImages;
  const currentImageUrl = activeReel[photoIndex % activeReel.length];

  // Auto-advance slideshow by default
  useEffect(() => {
    if (!isSlideshow || activeReel.length <= 1) return;

    const timer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setImgError(false);
        setPhotoIndex((prev) => (prev + 1) % activeReel.length);
        setFade(true);
      }, 250);
    }, slideIntervalMs);

    return () => clearInterval(timer);
  }, [isSlideshow, activeReel.length, slideIntervalMs]);

  const handleNextPhoto = () => {
    setFade(false);
    setTimeout(() => {
      setImgError(false);
      setPhotoIndex((prev) => (prev + 1) % activeReel.length);
      setFade(true);
    }, 200);
  };

  const handlePrevPhoto = () => {
    setFade(false);
    setTimeout(() => {
      setImgError(false);
      setPhotoIndex((prev) => (prev - 1 + activeReel.length) % activeReel.length);
      setFade(true);
    }, 200);
  };

  const fallbackScene = FALLBACK_GRADIENTS[photoIndex % FALLBACK_GRADIENTS.length];

  const handleSelectFolder = async () => {
    if (window.desktopAPI && window.desktopAPI.selectPhotoFolder) {
      const res = await window.desktopAPI.selectPhotoFolder();
      if (!res.canceled && res.images && res.images.length > 0) {
        if (onFolderSelected) {
          onFolderSelected(res.images, res.folderPath);
        }
      }
    } else {
      const input = document.createElement('input');
      input.type = 'file';
      input.webkitdirectory = true;
      input.onchange = (e) => {
        const files = Array.from(e.target.files);
        const imgFiles = files.filter((f) => f.type.startsWith('image/'));
        if (imgFiles.length > 0) {
          const blobUrls = imgFiles.slice(0, 10).map((f) => URL.createObjectURL(f));
          if (onFolderSelected) {
            onFolderSelected(blobUrls, 'Local Folder');
          }
        }
      };
      input.click();
    }
  };

  return (
    <div className="apple-card p-6 flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08] mb-3">
          <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-sm tracking-tight">
            <ImageIcon size={16} className="text-[#0071e3]" />
            <span>Photos</span>
            {isSlideshow && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#34c759]/15 text-[#34c759] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34c759] animate-pulse" />
                Slideshow
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Toggle Slideshow button */}
            <button
              onClick={() => setIsSlideshow(!isSlideshow)}
              className={`p-1.5 rounded-full transition-colors cursor-pointer text-xs flex items-center gap-1 px-2.5 ${
                isSlideshow
                  ? 'bg-[#0071e3]/10 dark:bg-[#0a84ff]/20 text-[#0071e3] dark:text-[#0a84ff]'
                  : 'bg-black/5 dark:bg-white/10 text-slate-600 dark:text-slate-300'
              }`}
              title={isSlideshow ? 'Pause Slideshow' : 'Start Slideshow'}
            >
              {isSlideshow ? <Pause size={12} /> : <Play size={12} />}
              <span className="hidden sm:inline text-[11px] font-medium">
                {isSlideshow ? 'Pause' : 'Play'}
              </span>
            </button>

            <button
              onClick={handleSelectFolder}
              className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/15 transition-colors flex items-center gap-1 cursor-pointer"
              title="Select photo folder from your PC"
            >
              <FolderOpen size={12} />
              <span className="hidden sm:inline">Folder</span>
            </button>
          </div>
        </div>

        {/* Vision Pro Style Photo Frame */}
        <div className="relative w-full flex-1 min-h-[220px] rounded-2xl overflow-hidden shadow-md group bg-black/5 dark:bg-black/40">
          {!imgError ? (
            <img
              src={currentImageUrl}
              alt="Vision Inspiration"
              loading="eager"
              decoding="async"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-105 ${
                fade ? 'opacity-100 scale-100' : 'opacity-20 scale-[0.98]'
              }`}
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${fallbackScene.gradient} flex flex-col items-center justify-center p-6 text-center text-white relative select-none`}
            >
              <div className="w-16 h-16 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center mb-3 shadow-lg">
                <Sparkles size={28} className="text-white/90" />
              </div>
              <div className="text-base font-semibold tracking-tight">{fallbackScene.name}</div>
              <div className="text-xs text-white/70 mt-0.5 font-medium">
                {fallbackScene.subtitle}
              </div>
            </div>
          )}

          {/* Frosted Glass Overlay Navigation */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3 pointer-events-none">
            <div className="flex justify-between items-center text-white text-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-md">
                {photoIndex + 1} of {activeReel.length}
              </span>
              <div className="flex items-center gap-1">
                {isSlideshow && (
                  <span className="px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-[10px] text-emerald-400">
                    6s interval
                  </span>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center pointer-events-auto">
              <button
                onClick={handlePrevPhoto}
                className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md text-white flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
                title="Previous Photo"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={handleNextPhoto}
                className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md text-white flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
                title="Next Photo"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Dots Indicator */}
      <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {activeReel.slice(0, 7).map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setImgError(false);
                setPhotoIndex(idx);
              }}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                photoIndex % activeReel.length === idx
                  ? 'w-5 bg-[#0071e3]'
                  : 'w-1.5 bg-black/20 dark:bg-white/20'
              }`}
              title={`Photo ${idx + 1}`}
            />
          ))}
          {activeReel.length > 7 && (
            <span className="text-[10px] text-[#86868b] dark:text-[#a1a1a6] ml-1">
              +{activeReel.length - 7}
            </span>
          )}
        </div>

        <button
          onClick={handleNextPhoto}
          className="text-xs text-[#0071e3] dark:text-[#0a84ff] font-medium hover:underline cursor-pointer flex items-center gap-1"
        >
          <span>Next</span>
          <ChevronRight size={12} />
        </button>
      </div>
    </div>
  );
});
