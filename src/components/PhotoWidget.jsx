import React, { useState } from 'react';
import { Camera, RefreshCw, Maximize2, Minimize2, ArrowUpRight, FolderOpen } from 'lucide-react';

export function PhotoWidget({ images = [], onFolderSelected }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const [showInput, setShowInput] = useState(false);

  // Fallback defaults if array is empty
  const defaultImages = [
    "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80"
  ];

  const activeReel = images && images.length > 0 ? images : defaultImages;
  const currentImageUrl = activeReel[photoIndex % activeReel.length];

  const handleNextPhoto = () => {
    setPhotoIndex((prev) => (prev + 1) % activeReel.length);
  };

  const handleSelectFolder = async () => {
    if (window.desktopAPI && window.desktopAPI.selectPhotoFolder) {
      const res = await window.desktopAPI.selectPhotoFolder();
      if (!res.canceled && res.images && res.images.length > 0) {
        if (onFolderSelected) {
          onFolderSelected(res.images, res.folderPath);
        }
      } else if (res.images && res.images.length === 0) {
        alert("No supported images (.jpg, .png, .webp, .gif) were found in that folder.");
      }
    } else {
      // Browser fallback (webkitdirectory)
      const input = document.createElement('input');
      input.type = 'file';
      input.webkitdirectory = true;
      input.onchange = (e) => {
        const files = Array.from(e.target.files);
        const imgFiles = files.filter(f => f.type.startsWith('image/'));
        if (imgFiles.length > 0) {
          const blobUrls = imgFiles.slice(0, 10).map(f => URL.createObjectURL(f));
          if (onFolderSelected) {
            onFolderSelected(blobUrls, 'Local Folder');
          }
        }
      };
      input.click();
    }
  };

  return (
    <div className={`brutal-card bg-white p-4 flex flex-col justify-between ${
      isFullscreen ? "fixed inset-4 z-50 shadow-[12px_12px_0px_#000]" : ""
    }`}>
      {/* Top Header Strip */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b-2 border-black">
        <div className="flex items-center gap-2 font-mono font-black text-xs uppercase tracking-wider">
          <span className="w-3 h-3 bg-[#ff5252] border border-black inline-block" />
          <span>REEL // {(photoIndex % activeReel.length) + 1} OF {activeReel.length}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleSelectFolder}
            title="Select Local Photo Folder"
            className="skeuo-btn p-1.5 bg-[#ffe600] text-black text-xs flex items-center gap-1"
          >
            <FolderOpen size={14} className="stroke-[3]" />
            <span className="hidden sm:inline font-mono font-black text-[10px]">FOLDER</span>
          </button>
          <button
            onClick={() => setShowInput(!showInput)}
            title="Custom Image Link"
            className="skeuo-btn p-1.5 bg-white text-black text-xs"
          >
            <ArrowUpRight size={14} className="stroke-[3]" />
          </button>
          <button
            onClick={handleNextPhoto}
            title="Cycle Next Image"
            className="skeuo-btn p-1.5 bg-[#4deeea] text-black text-xs"
          >
            <RefreshCw size={14} className="stroke-[3]" />
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            className="skeuo-btn p-1.5 bg-white text-black text-xs"
          >
            {isFullscreen ? <Minimize2 size={14} className="stroke-[3]" /> : <Maximize2 size={14} className="stroke-[3]" />}
          </button>
        </div>
      </div>

      {showInput && (
        <div className="mb-3">
          <input
            type="text"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="OVERRIDE IMAGE URL..."
            className="w-full text-xs font-mono font-bold bg-[#fdfaf4] p-2 border-2 border-black uppercase placeholder-black/50 focus:outline-none shadow-[2px_2px_0px_#000]"
          />
        </div>
      )}

      {/* Frame / Photo Canvas */}
      <div className="relative border-4 border-black bg-black overflow-hidden aspect-[4/3] group">
        <img
          src={customUrl || currentImageUrl}
          alt={`Visual Frame ${(photoIndex % activeReel.length) + 1}`}
          className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 transition-all duration-300"
        />
        <div className="absolute top-2 left-2 bg-black text-white font-mono text-[10px] font-black px-1.5 py-0.5 border border-white">
          ISO 400
        </div>
      </div>

      {/* Caption footer */}
      <div className="mt-3 pt-2 flex items-center justify-between text-xs font-mono font-bold border-t-2 border-black">
        <span className="truncate uppercase text-black font-black tracking-tight">
          CUSTOM VISUAL FEED
        </span>
        <span className="text-[10px] bg-black text-white px-1.5 py-0.5 uppercase ml-2 flex-shrink-0">
          INDEX #{((photoIndex % activeReel.length) + 1).toString().padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
