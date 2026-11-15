import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Radio,
  Music2,
  Laptop,
  Headphones
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

// Ambient Focus Soundscapes
const SOUNDSCAPES = [
  {
    id: 'lofi',
    title: 'Lofi Girl • Chill Beats',
    subtitle: 'Lofi Beats',
    color: 'from-rose-500 to-indigo-600',
    type: 'Binaural Lofi Chord Drone'
  },
  {
    id: 'synthwave',
    title: 'Synthwave • Sunset Chill',
    subtitle: 'Sunset Synth',
    color: 'from-amber-500 to-pink-600',
    type: 'Warm Analog Saw Pad'
  },
  {
    id: 'deep-focus',
    title: 'Deep Focus Ambient',
    subtitle: 'Deep Focus',
    color: 'from-teal-500 to-blue-700',
    type: 'Subtle Pink Noise Drift'
  },
  {
    id: 'rain-forest',
    title: 'Forest & Rain Sounds',
    subtitle: 'Rain & Nature',
    color: 'from-emerald-500 to-cyan-700',
    type: 'Harmonic Natural Ambience'
  }
];

export const AudioPlayerWidget = React.memo(function AudioPlayerWidget() {
  const [mode, setMode] = useLocalStorage('rawdesk_audio_mode', 'system'); // 'system' | 'ambient'
  const [activeStationIndex, setActiveStationIndex] = useLocalStorage('rawdesk_audio_station_v3', 0);
  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);
  const [volume, setVolume] = useLocalStorage('rawdesk_audio_volume', 70);
  const [isMuted, setIsMuted] = useState(false);
  const [ambientProgressSec, setAmbientProgressSec] = useState(42);

  // Live System Media State from Windows SMTC
  const [systemMedia, setSystemMedia] = useState({
    hasMedia: false,
    title: '',
    artist: '',
    sourceApp: '',
    status: 'Stopped', // 'Playing' | 'Paused' | 'Stopped'
    position: 0,
    duration: 0
  });

  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);
  const gainNodeRef = useRef(null);
  const oscRef = useRef([]);

  const currentStation = SOUNDSCAPES[activeStationIndex % SOUNDSCAPES.length];

  // 1. Poll Windows SMTC for real active system media (Spotify, Chrome, Brave, Apple Music, VLC, etc.)
  useEffect(() => {
    let isMounted = true;

    const pollMedia = async () => {
      if (window.desktopAPI?.getMediaInfo) {
        try {
          const info = await window.desktopAPI.getMediaInfo();
          if (isMounted && info) {
            setSystemMedia((prev) => {
              // Only update if changed to avoid unnecessary re-renders
              if (
                prev.hasMedia !== info.hasMedia ||
                prev.title !== info.title ||
                prev.artist !== info.artist ||
                prev.status !== info.status ||
                Math.abs(prev.position - info.position) > 2
              ) {
                return {
                  hasMedia: info.hasMedia || (info.title && info.title.trim().length > 0),
                  title: info.title || 'System Audio',
                  artist: info.artist || info.sourceApp || 'Media Player',
                  sourceApp: info.sourceApp || '',
                  status: info.status || 'Stopped',
                  position: info.position || 0,
                  duration: info.duration || 0
                };
              }
              return prev;
            });

            // If system media is actively playing, auto-prefer system mode if in initial default
            if (info.hasMedia && info.status === 'Playing' && mode === 'ambient' && !isAmbientPlaying) {
              setMode('system');
            }
          }
        } catch {
          // ignore error
        }
      }
    };

    // Defer initial poll so the app window & UI frame paint instantly without CPU contention
    const initialDelay = setTimeout(() => {
      pollMedia();
    }, 1200);

    const timer = setInterval(pollMedia, 3200);
    return () => {
      isMounted = false;
      clearTimeout(initialDelay);
      clearInterval(timer);
    };
  }, [mode, isAmbientPlaying, setMode]);

  // Handle System Media Controls
  const handleSystemControl = async (action) => {
    if (window.desktopAPI?.controlMediaPlayback) {
      await window.desktopAPI.controlMediaPlayback(action);
      // Optimistically toggle state for instant UI responsiveness
      if (action === 'play-pause') {
        setSystemMedia((prev) => ({
          ...prev,
          status: prev.status === 'Playing' ? 'Paused' : 'Playing'
        }));
      }
      // Re-poll after 500ms
      setTimeout(async () => {
        if (window.desktopAPI?.getMediaInfo) {
          const fresh = await window.desktopAPI.getMediaInfo();
          if (fresh) {
            setSystemMedia({
              hasMedia: fresh.hasMedia,
              title: fresh.title || '',
              artist: fresh.artist || fresh.sourceApp || '',
              sourceApp: fresh.sourceApp || '',
              status: fresh.status || 'Stopped',
              position: fresh.position || 0,
              duration: fresh.duration || 0
            });
          }
        }
      }, 500);
    }
  };

  // 2. Web Audio Tone Generator for Ambient Mode
  const stopAmbientAudio = React.useCallback(() => {
    if (oscRef.current && oscRef.current.length > 0) {
      oscRef.current.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {}
      });
      oscRef.current = [];
    }
  }, []);

  const startAmbientAudio = React.useCallback(() => {
    stopAmbientAudio();
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const gain = ctx.createGain();
      const currentVol = isMuted ? 0 : (volume / 100) * 0.12;
      gain.gain.setValueAtTime(currentVol, ctx.currentTime);
      gain.connect(ctx.destination);
      gainNodeRef.current = gain;

      let freqs = [220, 277.18, 329.63];
      if (activeStationIndex === 1) freqs = [174.61, 220, 261.63, 329.63];
      if (activeStationIndex === 2) freqs = [130.81, 196, 261.63];
      if (activeStationIndex === 3) freqs = [196, 246.94, 293.66, 392];

      const oscs = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, ctx.currentTime);

        const subGain = ctx.createGain();
        subGain.gain.setValueAtTime(0.3 / freqs.length, ctx.currentTime);
        osc.connect(subGain);
        subGain.connect(gain);
        osc.start();
        return osc;
      });

      oscRef.current = oscs;
    } catch (e) {
      console.warn('Web Audio synthesis initialization:', e);
    }
  }, [activeStationIndex, isMuted, stopAmbientAudio, volume]);

  const handleToggleAmbient = () => {
    if (isAmbientPlaying) {
      stopAmbientAudio();
      setIsAmbientPlaying(false);
    } else {
      startAmbientAudio();
      setIsAmbientPlaying(true);
    }
  };

  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      const targetVol = isMuted ? 0 : (volume / 100) * 0.12;
      gainNodeRef.current.gain.setTargetAtTime(targetVol, audioCtxRef.current.currentTime, 0.05);
    }
    if (window.desktopAPI?.setSystemVolume) {
      window.desktopAPI.setSystemVolume(isMuted ? 0 : volume);
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isAmbientPlaying && mode === 'ambient') {
      startAmbientAudio();
    }
    return () => stopAmbientAudio();
  }, [activeStationIndex, mode, isAmbientPlaying, startAmbientAudio, stopAmbientAudio]);

  // Ambient timer ticker
  useEffect(() => {
    if (!isAmbientPlaying || mode !== 'ambient') return;
    const interval = setInterval(() => {
      setAmbientProgressSec((prev) => (prev >= 240 ? 0 : prev + 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [isAmbientPlaying, mode]);

  const isSystemPlaying = systemMedia.status === 'Playing';
  const isCurrentlyPlaying = mode === 'system' ? isSystemPlaying : isAmbientPlaying;

  // Visualizer Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let phase = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const barCount = 20;
      const barWidth = 3;
      const gap = (w - barCount * barWidth) / (barCount - 1);

      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + gap);
        let barHeight = 4;
        if (isCurrentlyPlaying) {
          const factor = Math.sin(phase + i * 0.45) * 0.5 + 0.5;
          barHeight = Math.max(4, factor * (h - 6));
        }
        const y = (h - barHeight) / 2;

        ctx.fillStyle = isCurrentlyPlaying ? '#0071e3' : '#86868b';
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      if (isCurrentlyPlaying) {
        phase += 0.09;
      }
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isCurrentlyPlaying]);

  const formatSec = (s) => {
    if (!s || isNaN(s)) return '0:00';
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="apple-card p-6 flex flex-col justify-between h-full transition-all">
      <div>
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08] mb-4">
          <div className="flex items-center gap-2">
            <Music2 size={16} className="text-[#0071e3]" />
            <h2 className="font-semibold text-slate-900 dark:text-white text-sm tracking-tight">
              Music & Sounds
            </h2>
          </div>

          {/* Mode Switcher Pills */}
          <div className="flex items-center bg-black/[0.05] dark:bg-white/[0.08] p-0.5 rounded-full text-xs">
            <button
              onClick={() => setMode('system')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1 ${
                mode === 'system'
                  ? 'bg-white dark:bg-[#2c2c2e] text-[#0071e3] dark:text-[#0a84ff] shadow-xs'
                  : 'text-[#86868b] dark:text-[#a1a1a6] hover:text-black dark:hover:text-white'
              }`}
            >
              <Laptop size={12} />
              <span>System</span>
              {systemMedia.hasMedia && (
                <span className={`w-1.5 h-1.5 rounded-full ${isSystemPlaying ? 'bg-[#34c759] animate-pulse' : 'bg-amber-400'}`} />
              )}
            </button>
            <button
              onClick={() => setMode('ambient')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1 ${
                mode === 'ambient'
                  ? 'bg-white dark:bg-[#2c2c2e] text-[#0071e3] dark:text-[#0a84ff] shadow-xs'
                  : 'text-[#86868b] dark:text-[#a1a1a6] hover:text-black dark:hover:text-white'
              }`}
            >
              <Headphones size={12} />
              <span>Ambient</span>
            </button>
          </div>
        </div>

        {/* Display Card: System Media Mode */}
        {mode === 'system' ? (
          <div>
            <div className="p-4 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.08] mb-4 flex items-center gap-4">
              {/* Media Icon Art */}
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0071e3] to-indigo-600 shadow-md flex items-center justify-center text-white flex-shrink-0 relative overflow-hidden group">
                <Music2 size={24} className={isSystemPlaying ? 'animate-pulse' : ''} />
              </div>

              {/* Track Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {systemMedia.hasMedia && systemMedia.title
                      ? systemMedia.title
                      : 'No Active Media Playing'}
                  </h3>
                </div>
                <p className="text-xs text-[#86868b] dark:text-[#a1a1a6] truncate mb-2">
                  {systemMedia.hasMedia && (systemMedia.artist || systemMedia.sourceApp)
                    ? `${systemMedia.artist} ${systemMedia.sourceApp ? `• ${systemMedia.sourceApp}` : ''}`
                    : 'Play music on Spotify, YouTube, or Apple Music'}
                </p>

                {/* Live Waveform Canvas */}
                <canvas ref={canvasRef} width={180} height={18} className="w-full h-4 block" />
              </div>
            </div>

            {/* System Media Timeline */}
            <div className="mb-4">
              <div className="w-full h-1.5 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden relative">
                <div
                  className="h-full bg-[#0071e3] rounded-full transition-all duration-300"
                  style={{
                    width: systemMedia.duration > 0
                      ? `${Math.min(100, (systemMedia.position / systemMedia.duration) * 100)}%`
                      : isSystemPlaying ? '65%' : '0%'
                  }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-[#86868b] dark:text-[#a1a1a6] mt-1">
                <span>{systemMedia.duration > 0 ? formatSec(systemMedia.position) : isSystemPlaying ? 'Playing' : '0:00'}</span>
                <span>{systemMedia.duration > 0 ? formatSec(systemMedia.duration) : 'Live'}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4 mb-4">
              <button
                onClick={() => handleSystemControl('prev')}
                className="p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer active:scale-95"
                title="Previous Track"
              >
                <SkipBack size={18} />
              </button>

              <button
                onClick={() => handleSystemControl('play-pause')}
                className="w-12 h-12 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
                title={isSystemPlaying ? 'Pause Windows Media' : 'Play Windows Media'}
              >
                {isSystemPlaying ? (
                  <Pause size={20} className="fill-white" />
                ) : (
                  <Play size={20} className="fill-white translate-x-0.5" />
                )}
              </button>

              <button
                onClick={() => handleSystemControl('next')}
                className="p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer active:scale-95"
                title="Next Track"
              >
                <SkipForward size={18} />
              </button>
            </div>

            <div className="text-center mb-4">
              <span className="text-[11px] text-[#86868b] dark:text-[#a1a1a6]">
                Controls Windows Media, Spotify, YouTube & browsers directly
              </span>
            </div>
          </div>
        ) : (
          /* Display Card: Ambient Mode */
          <div>
            <div className="p-4 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.08] mb-4 flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${currentStation.color} shadow-md flex items-center justify-center text-white flex-shrink-0 relative overflow-hidden group`}
              >
                <div className="absolute inset-0 bg-black/10" />
                <Radio size={22} className={isAmbientPlaying ? 'animate-pulse' : ''} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {currentStation.title}
                  </h3>
                </div>
                <p className="text-xs text-[#86868b] dark:text-[#a1a1a6] truncate mb-2">
                  {currentStation.subtitle}
                </p>

                <canvas ref={canvasRef} width={180} height={18} className="w-full h-4 block" />
              </div>
            </div>

            {/* Ambient Timeline */}
            <div className="mb-4">
              <div className="w-full h-1.5 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden relative">
                <div
                  className="h-full bg-[#0071e3] rounded-full transition-all duration-300"
                  style={{ width: `${(ambientProgressSec / 240) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-[#86868b] dark:text-[#a1a1a6] mt-1">
                <span>{formatSec(ambientProgressSec)}</span>
                <span>4:00</span>
              </div>
            </div>

            {/* Ambient Transport Controls */}
            <div className="flex items-center justify-center gap-4 mb-4">
              <button
                onClick={() =>
                  setActiveStationIndex((prev) => (prev - 1 + SOUNDSCAPES.length) % SOUNDSCAPES.length)
                }
                className="p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                title="Previous Station"
              >
                <SkipBack size={18} />
              </button>

              <button
                onClick={handleToggleAmbient}
                className="w-12 h-12 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
                title={isAmbientPlaying ? 'Pause Ambient Sound' : 'Play Ambient Sound'}
              >
                {isAmbientPlaying ? (
                  <Pause size={20} className="fill-white" />
                ) : (
                  <Play size={20} className="fill-white translate-x-0.5" />
                )}
              </button>

              <button
                onClick={() => setActiveStationIndex((prev) => (prev + 1) % SOUNDSCAPES.length)}
                className="p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                title="Next Station"
              >
                <SkipForward size={18} />
              </button>
            </div>

            {/* Station Selector Chips */}
            <div className="space-y-1 mb-4">
              <div className="text-[10px] font-medium text-[#86868b] dark:text-[#a1a1a6] uppercase tracking-wider mb-1.5">
                Soundscapes
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {SOUNDSCAPES.map((sc, idx) => (
                  <button
                    key={sc.id}
                    onClick={() => {
                      setActiveStationIndex(idx);
                      if (!isAmbientPlaying) setIsAmbientPlaying(true);
                    }}
                    className={`text-left px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all truncate cursor-pointer ${
                      activeStationIndex === idx
                        ? 'bg-[#0071e3]/10 dark:bg-[#0a84ff]/20 text-[#0071e3] dark:text-[#0a84ff] border border-[#0071e3]/30 font-semibold'
                        : 'bg-black/[0.02] dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 hover:bg-black/[0.04]'
                    }`}
                  >
                    {sc.title.split('•')[0].trim()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Volume Scrubber Slider */}
        <div className="flex items-center gap-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-slate-500 hover:text-black dark:hover:text-white cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <input
            type="range"
            min="0"
            max="100"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(Number(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="flex-1 accent-[#0071e3] h-1.5 bg-black/10 dark:bg-white/10 rounded-full cursor-pointer"
          />
          <span className="text-[11px] font-mono text-[#86868b] dark:text-[#a1a1a6] w-8 text-right">
            {isMuted ? '0%' : `${volume}%`}
          </span>
        </div>
      </div>
    </div>
  );
});
