import { useState } from 'react';
import { Play, Pause, Trash2 } from 'lucide-react';
import { formatDuration } from '../../hooks/useVoiceRecorder';

// Shared between the view-mode body (no onRemove — read-only) and the edit
// toolbar's voice popup (onRemove passed — can delete). Owns the <audio>
// element itself since only one of those two ever renders at a time.
export default function EntryVoicePlayer({ voiceUri, audioElRef, isPlaying, setIsPlaying, onToggle, onRemove, ink }) {
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  if (!voiceUri) return null;

  const syncDuration = (el) => setDuration(Number.isFinite(el.duration) ? el.duration : 0);

  const handleLoadedMetadata = (e) => {
    const el = e.currentTarget;
    setCurrent(0);
    // Browser-recorded .webm files report an infinite duration, which breaks seeking.
    // Jumping to a huge time makes the browser work out the real length, then we go back to 0.
    if (el.duration === Infinity) {
      const reset = () => {
        el.removeEventListener('timeupdate', reset);
        el.currentTime = 0;
      };
      el.addEventListener('timeupdate', reset);
      el.currentTime = 1e101;
    } else {
      syncDuration(el);
    }
  };

  const handleSeek = (e) => {
    const t = Number(e.target.value);
    if (audioElRef.current) audioElRef.current.currentTime = t;
    setCurrent(t);
  };

  return (
    <div className="flex items-center gap-3 mb-4 px-4 py-3 rounded-2xl" style={{ background: 'rgba(0,0,0,0.04)', color: ink }}>
      <audio
        ref={audioElRef}
        src={voiceUri}
        preload="auto"
        onLoadedMetadata={handleLoadedMetadata}
        onDurationChange={(e) => syncDuration(e.currentTarget)}
        onTimeUpdate={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) setCurrent(e.currentTarget.currentTime);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        className="hidden"
      />
      <button
        type="button"
        onClick={onToggle}
        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
        style={{ background: 'var(--accent)' }}
        aria-label={isPlaying ? 'pause voice note' : 'play voice note'}
      >
        {isPlaying ? (
          <Pause size={15} fill="white" stroke="none" />
        ) : (
          <Play size={15} fill="white" stroke="none" className="ml-0.5" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.1}
          value={Math.min(current, duration || 0)}
          onChange={handleSeek}
          disabled={!duration}
          aria-label="seek voice note"
          className="w-full h-1.5 cursor-pointer disabled:opacity-50"
          style={{ accentColor: 'var(--accent)' }}
        />
        <div className="flex justify-between text-[11px] font-semibold opacity-70 mt-0.5">
          <span>{formatDuration(Math.floor(current))}</span>
          <span>{duration ? formatDuration(Math.floor(duration)) : '--:--'}</span>
        </div>
      </div>

      {onRemove && (
        <button type="button" onClick={onRemove} aria-label="delete voice recording">
          <Trash2 size={15} style={{ color: '#ef4444' }} />
        </button>
      )}
    </div>
  );
}