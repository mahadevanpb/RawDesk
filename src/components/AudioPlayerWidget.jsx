import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, RadioTower, Disc, Laptop, Music2, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

// Curated focus audio streams
const PRESET_STREAMS = [
  {
    id: 'lofi-girl',
    title: 'Lofi Girl - Chill Beats',
    source: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=0',
    type: 'Lofi Hip Hop'
  },
  {
    id: 'synthwave',
    title: 'Synthwave / Chillwave Radio',
    source: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/4xDzrJKXOOY?autoplay=0',
    type: 'Retrowave'
  },
  {
    id: 'spotify-focus',
    title: 'Deep Focus Ambient Playlist',
    source: 'spotify',
    embedUrl: 'https://open.spotify.com/embed/playlist/37i9dQZF1DXdLEN7aqioXM?utm_source=generator&theme=0',
    type: 'Spotify Ambient'
  },
  {
    id: 'ambient-nature',
    title: 'Forest & Rain Soundscape',
    source: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/mPZkdNFkNps?autoplay=0',
    type: 'Binaural / Nature'
  }
];

function formatTime(totalSeconds) {
  if (!totalSeconds || isNaN(totalSeconds) || totalSeconds < 0) return '0:00';
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function AudioPlayerWidget() {
  const [activeStreamIndex, setActiveStreamIndex] = useLocalStorage('rawdesk_active_stream', 0);
  const [customEmbedUrl, setCustomEmbedUrl] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [showAmbientPlayer, setShowAmbientPlayer] = useState(false);
  const [activeMediaKeyMsg, setActiveMediaKeyMsg] = useState('');
  const [volume, setVolume] = useLocalStorage('rawdesk_master_volume', 75);

  // Live System Media metadata (Spotify, YouTube Music in browser, Windows media)
  const [mediaInfo, setMediaInfo] = useState({
    hasMedia: false,
    title: '',
    artist: '',
    status: '',
    position: 0,
    duration: 0
  });
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPos, setSeekPos] = useState(0);

  const currentStream = PRESET_STREAMS[activeStreamIndex] || PRESET_STREAMS[0];

  // Poll system media every 2 seconds when running in desktop mode
  useEffect(() => {
    let isMounted = true;

    const fetchMedia = async () => {
      if (window.desktopAPI?.getMediaInfo && !isSeeking) {
        try {
          const info = await window.desktopAPI.getMediaInfo();
          if (isMounted && info) {
            setMediaInfo((prev) => ({
              ...prev,
              ...info
            }));
          }
        } catch (e) {}
      }
    };

    fetchMedia();
    const interval = setInterval(fetchMedia, 2000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [isSeeking]);

  // Smoothly increment current track position locally while playing
  useEffect(() => {
    if (mediaInfo.hasMedia && mediaInfo.status.toLowerCase() === 'playing' && !isSeeking) {
      const timer = setInterval(() => {
        setMediaInfo((prev) => {
          if (prev.duration > 0 && prev.position < prev.duration) {
            return { ...prev, position: Math.min(prev.duration, prev.position + 1) };
          }
          return prev;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [mediaInfo.hasMedia, mediaInfo.status, isSeeking]);

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customEmbedUrl.trim()) return;
    setIsCustomMode(true);
    setShowInput(false);
  };

  const getEffectiveUrl = () => {
    if (isCustomMode && customEmbedUrl) {
      if (customEmbedUrl.includes('watch?v=')) {
        return customEmbedUrl.replace('watch?v=', 'embed/');
      }
      return customEmbedUrl;
    }
    return currentStream.embedUrl;
  };

  // Hardware System Media Controls (Spotify / YouTube Desktop / Browser / Windows Media)
  const triggerMediaKey = async (action) => {
    if (window.desktopAPI && window.desktopAPI.controlMediaPlayback) {
      await window.desktopAPI.controlMediaPlayback(action);
      setActiveMediaKeyMsg(`TRIGGERED: ${action.toUpperCase()}`);
      setTimeout(() => setActiveMediaKeyMsg(''), 2000);
      // Immediately refresh media state after half a second
      setTimeout(async () => {
        if (window.desktopAPI?.getMediaInfo) {
          const info = await window.desktopAPI.getMediaInfo();
          if (info) setMediaInfo(info);
        }
      }, 600);
    } else {
      setActiveMediaKeyMsg(`DESKTOP RUN REQUIRED FOR SYSTEM MEDIA`);
      setTimeout(() => setActiveMediaKeyMsg(''), 2500);
    }
  };

  const handleVolumeChange = async (e) => {
    const val = Number(e.target.value);
    setVolume(val);
    if (window.desktopAPI?.setSystemVolume) {
      window.desktopAPI.setSystemVolume(val);
    }
  };

  const openYouTubeMusic = () => {
    const ytUrl = 'https://music.youtube.com';
    if (window.desktopAPI?.openUrl) {
      window.desktopAPI.openUrl(ytUrl);
    } else {
      window.open(ytUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSeekChange = (e) => {
    setIsSeeking(true);
    setSeekPos(Number(e.target.value));
  };

  const handleSeekCommit = async (e) => {
    const targetSeconds = Number(e.target.value);
    setIsSeeking(false);
    setMediaInfo((prev) => ({ ...prev, position: targetSeconds }));
    if (window.desktopAPI?.seekMedia) {
      await window.desktopAPI.seekMedia(targetSeconds);
    }
  };

  const currentDisplayPosition = isSeeking ? seekPos : (mediaInfo.position || 0);
  const trackDuration = mediaInfo.duration || 0;
  const isPlaying = mediaInfo.status?.toLowerCase() === 'playing';

  return (
    <div className="brutal-card bg-white p-5 flex flex-col justify-between">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b-2 border-black">
        <div className="flex items-center gap-2">
          <RadioTower size={16} className="stroke-[3] text-[#ff5252]" />
          <h3 className="font-mono font-black text-xs uppercase tracking-wider text-black">
            AUDIO_STATION // {isCustomMode ? 'CUSTOM LINK' : currentStream.type}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Quick YouTube Music Shortcut in Default Browser */}
          <button
            onClick={openYouTubeMusic}
            className="skeuo-btn px-2 py-1 bg-[#ff0000] text-white text-[10px] font-mono font-black flex items-center gap-1 cursor-pointer shadow-[2px_2px_0px_#000]"
            title="Open YouTube Music in Default Browser"
          >
            <Music2 size={12} className="stroke-[3]" />
            <span>YT MUSIC</span>
          </button>

          <button
            onClick={() => setShowInput(!showInput)}
            className="skeuo-btn p-1 bg-white text-black text-[10px] font-mono font-black flex items-center gap-1 cursor-pointer"
            title="Custom embed or URL"
          >
            <Disc size={12} className="stroke-[3]" />
            <span>SOURCE</span>
          </button>
        </div>
      </div>

      {/* SYSTEM MEDIA CONTROLLER (Controls Spotify, YouTube Music, Browser Media) */}
      <div className="mt-3 p-3 bg-[#ffe600] border-2 border-black brutal-card shadow-[3px_3px_0px_#000]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase text-black">
            <Laptop size={13} className="stroke-[3]" />
            <span>NOW PLAYING // SYSTEM MEDIA</span>
          </div>
          {activeMediaKeyMsg ? (
            <span className="font-mono text-[9px] font-black bg-black text-[#ffe600] px-1 animate-pulse">
              {activeMediaKeyMsg}
            </span>
          ) : (
            <span className="font-mono text-[9px] font-black bg-black text-white px-1.5 py-0.5 border border-black uppercase">
              {mediaInfo.hasMedia ? (isPlaying ? '▶ ACTIVE' : '❚❚ PAUSED') : 'IDLE / READY'}
            </span>
          )}
        </div>

        {/* Live Track Display Bar */}
        <div className="mb-2 p-2 bg-white border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="font-mono font-black text-xs uppercase text-black truncate tracking-tight">
              {mediaInfo.hasMedia && mediaInfo.title ? mediaInfo.title : 'NO TRACK DETECTED'}
            </div>
            <div className="font-mono text-[10px] font-bold text-black/70 truncate">
              {mediaInfo.hasMedia && mediaInfo.artist ? mediaInfo.artist : 'PLAY AUDIO VIA YT MUSIC, SPOTIFY OR BROWSER'}
            </div>
          </div>
          {isPlaying && (
            <span className="w-2.5 h-2.5 bg-[#74ee15] border border-black inline-block animate-ping flex-shrink-0" />
          )}
        </div>

        {/* Track Duration & Seek Timeline Slider */}
        <div className="p-2 bg-white border-2 border-black mb-2 shadow-[2px_2px_0px_#000] flex items-center gap-2">
          <span className="font-mono text-[10px] font-black tabular-nums text-black w-8">
            {formatTime(currentDisplayPosition)}
          </span>
          <input
            type="range"
            min="0"
            max={trackDuration > 0 ? trackDuration : 100}
            value={trackDuration > 0 ? currentDisplayPosition : 0}
            disabled={!mediaInfo.hasMedia || trackDuration === 0}
            onChange={handleSeekChange}
            onMouseUp={handleSeekCommit}
            onTouchEnd={handleSeekCommit}
            className="w-full accent-black cursor-pointer h-1.5 bg-[#f4ebd9] rounded-none border border-black disabled:opacity-40 disabled:cursor-not-allowed"
            title={trackDuration > 0 ? `Seek: ${formatTime(currentDisplayPosition)} / ${formatTime(trackDuration)}` : 'Duration timeline unavailable for this source'}
          />
          <span className="font-mono text-[10px] font-black tabular-nums text-black/80 w-8 text-right">
            {formatTime(trackDuration)}
          </span>
        </div>

        {/* Compact Controls Row: Playback Buttons + Volume Slider Side-by-Side */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {/* Playback Transport Buttons */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => triggerMediaKey('prev')}
              title="Previous Track"
              className="skeuo-btn bg-white py-1.5 flex items-center justify-center text-black cursor-pointer hover:bg-[#fdfaf4]"
            >
              <SkipBack size={13} className="stroke-[3]" />
            </button>

            <button
              onClick={() => triggerMediaKey('play-pause')}
              title="Play / Pause"
              className="skeuo-btn bg-[#ff5252] text-white py-1.5 flex items-center justify-center cursor-pointer hover:bg-[#e04545]"
            >
              {isPlaying ? (
                <Pause size={13} className="stroke-[3] fill-current" />
              ) : (
                <Play size={13} className="stroke-[3] fill-current" />
              )}
            </button>

            <button
              onClick={() => triggerMediaKey('next')}
              title="Next Track"
              className="skeuo-btn bg-white py-1.5 flex items-center justify-center text-black cursor-pointer hover:bg-[#fdfaf4]"
            >
              <SkipForward size={13} className="stroke-[3]" />
            </button>
          </div>

          {/* Master Volume Slider */}
          <div className="p-1.5 bg-white border-2 border-black flex items-center gap-2 shadow-[2px_2px_0px_#000]">
            <button
              onClick={() => triggerMediaKey('mute')}
              title="Mute / Unmute"
              className="p-0.5 hover:bg-[#ffe600] border border-transparent hover:border-black transition-colors"
            >
              {volume === 0 ? (
                <VolumeX size={14} className="stroke-[3] text-red-600" />
              ) : (
                <Volume2 size={14} className="stroke-[3] text-black" />
              )}
            </button>

            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={handleVolumeChange}
              className="w-full accent-black cursor-pointer h-1.5 bg-[#f4ebd9] rounded-none border border-black"
              title={`Master Volume: ${volume}%`}
            />

            <span className="font-mono font-black text-[10px] text-black w-8 text-right tabular-nums">
              {volume}%
            </span>
          </div>
        </div>
      </div>

      {/* Collapsible Ambient Stream & Custom Radio Hub */}
      <div className="mt-3 pt-3 border-t-2 border-black">
        <button
          type="button"
          onClick={() => setShowAmbientPlayer(!showAmbientPlayer)}
          className="w-full flex items-center justify-between p-2 bg-[#f4ebd9] hover:bg-[#eae0cd] border-2 border-black text-xs font-mono font-black uppercase text-black cursor-pointer transition-colors shadow-[2px_2px_0px_#000]"
        >
          <div className="flex items-center gap-1.5 truncate">
            <Disc size={13} className="stroke-[3]" />
            <span className="truncate">AMBIENT RADIO STREAMS // {isCustomMode ? 'CUSTOM LINK' : currentStream.title}</span>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="text-[10px] text-black/70">
              {showAmbientPlayer ? 'HIDE STREAMS' : 'SHOW EMBED'}
            </span>
            {showAmbientPlayer ? <ChevronUp size={14} className="stroke-[3]" /> : <ChevronDown size={14} className="stroke-[3]" />}
          </div>
        </button>

        {showAmbientPlayer && (
          <div className="mt-2.5 space-y-2.5 animate-in fade-in duration-200">
            {/* Custom Stream Input Tray */}
            {showInput && (
              <form onSubmit={handleCustomSubmit} className="flex gap-2">
                <input
                  type="url"
                  value={customEmbedUrl}
                  onChange={(e) => setCustomEmbedUrl(e.target.value)}
                  placeholder="PASTE YOUTUBE / SPOTIFY EMBED URL..."
                  className="w-full bg-[#fdfaf4] border-2 border-black p-2 text-xs font-mono font-bold uppercase shadow-[2px_2px_0px_#000] focus:outline-none"
                />
                <button
                  type="submit"
                  className="skeuo-btn bg-[#4deeea] px-3 text-xs font-mono font-black flex-shrink-0"
                >
                  PLAY
                </button>
              </form>
            )}

            {/* Preset Stream Selector Buttons */}
            <div className="grid grid-cols-2 gap-2">
              {PRESET_STREAMS.map((stream, idx) => (
                <button
                  key={stream.id}
                  onClick={() => {
                    setIsCustomMode(false);
                    setActiveStreamIndex(idx);
                  }}
                  className={`skeuo-btn p-2 text-left font-mono text-[11px] font-black truncate ${
                    !isCustomMode && activeStreamIndex === idx
                      ? 'bg-[#ffe600] text-black shadow-[0px_0px_0px_#000] translate-x-[2px] translate-y-[2px]'
                      : 'bg-white text-black hover:bg-[#f4ebd9]'
                  }`}
                >
                  <div className="truncate">▶ {stream.title}</div>
                </button>
              ))}
            </div>

            {/* Embedded Ambient Player View */}
            <div className="skeuo-inset bg-black border-4 border-black overflow-hidden aspect-[16/9] relative">
              <iframe
                src={getEffectiveUrl()}
                title={currentStream.title}
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer Details */}
      <div className="mt-3 pt-2 border-t-2 border-black flex items-center justify-between font-mono text-[10px] font-black uppercase text-black/70">
        <span className="truncate">STATUS: {mediaInfo.hasMedia ? (isPlaying ? 'ACTIVE AUDIO STREAM' : 'AUDIO PAUSED') : 'AUDIO STATION READY'}</span>
        <span className="bg-[#74ee15] text-black px-1.5 py-0.5 border border-black font-black flex-shrink-0 ml-2">
          SYSTEM ACTIVE
        </span>
      </div>
    </div>
  );
}
