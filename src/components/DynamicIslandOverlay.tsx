import React, { useState } from 'react';
import { Heart, Pause, Play, SkipBack, SkipForward, ChevronUp, X } from 'lucide-react';
import { DynamicPlayerConfig, Track } from '../types/zar';
import { TrackCover, WaveformBars } from './SharedUI';
import { formatTime } from '../services/lyricsService';

interface DynamicIslandProps {
  track: Track;
  config: DynamicPlayerConfig;
  isPlaying: boolean;
  currentTime: number;
  currentLyric: string;
  isLiked: boolean;
  audioOnly: boolean;
  batterySaver: boolean;
  inlinePreview?: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onToggleLike: () => void;
  onOpenPlayer: () => void;
  onHide?: () => void;
}

export const DynamicIslandWidget: React.FC<DynamicIslandProps> = ({
  track,
  config,
  isPlaying,
  currentTime,
  currentLyric,
  isLiked,
  audioOnly,
  batterySaver,
  inlinePreview = false,
  onTogglePlay,
  onNext,
  onPrev,
  onToggleLike,
  onOpenPlayer,
  onHide,
}) => {
  const [expanded, setExpanded] = useState(false);

  const widthPx =
    config.size === 'kecil' ? 236 : config.size === 'besar' ? 320 : 276;
  const ratioBoost = ((config.ratio - 50) / 50) * 34;
  const finalWidth = Math.max(200, Math.min(350, widthPx + ratioBoost));
  const strength = config.effectStrength / 100;
  const animate = !batterySaver && isPlaying && config.animation !== 'mati';
  const pct = track.duration > 0 ? (currentTime / track.duration) * 100 : 0;

  const boxStyle: React.CSSProperties = {
    width: inlinePreview ? '100%' : finalWidth,
    maxWidth: inlinePreview ? 330 : '92vw',
    borderRadius: expanded ? Math.max(20, config.roundness) : config.roundness,
    transform: `scale(${config.scale}) rotate(${config.tilt}deg)`,
    background: config.effectGlass
      ? `linear-gradient(145deg, rgba(16,22,38,${0.62 + strength * 0.28}), rgba(14,10,28,${0.72 + strength * 0.22}))`
      : '#090b12',
    border: config.effectNeon
      ? `1px solid rgba(101, 255, 74, ${0.25 + strength * 0.5})`
      : '1px solid rgba(255,255,255,0.16)',
    boxShadow: config.effectShadow
      ? `0 ${8 + strength * 14}px ${22 + strength * 24}px rgba(0,0,0,0.65)${
          config.effectNeon
            ? `, 0 0 ${12 + strength * 20}px rgba(101,255,74,${0.18 + strength * 0.24}), 0 0 ${16 + strength * 22}px rgba(168,85,247,${0.16 + strength * 0.26})`
            : ''
        }`
      : 'none',
    backdropFilter: config.effectGlass && !batterySaver ? `blur(${12 + strength * 16}px)` : undefined,
  };

  return (
    <div
      style={boxStyle}
      className={`text-white transition-all duration-300 select-none overflow-hidden ${
        animate && config.animation === 'denyut' ? 'zar-anim-pulse' : ''
      }`}
    >
      {/* Compact bar */}
      <div className="flex items-center gap-2.5 px-3 py-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className={`shrink-0 rounded-full overflow-hidden cursor-pointer ${
            animate && config.animation === 'putar' ? 'zar-anim-spin' : ''
          }`}
          aria-label={expanded ? 'Kecilkan Dynamic Player' : 'Perbesar Dynamic Player'}
        >
          <TrackCover track={track} audioOnly={audioOnly} className="w-8 h-8 rounded-full" />
        </button>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="min-w-0 flex-1 text-left cursor-pointer"
        >
          <div className="text-[11px] font-semibold truncate">{track.title}</div>
          <div className="text-[10px] text-white/60 truncate">{track.artist}</div>
        </button>

        {config.animation !== 'mati' && (
          <WaveformBars
            active={animate}
            bars={6}
            height={16}
            speed={config.animationSpeed}
            className="shrink-0"
          />
        )}

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Jeda' : 'Putar'}
          className="w-7 h-7 rounded-full zar-btn-neon flex items-center justify-center shrink-0 cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
        </button>

        {!inlinePreview && onHide && (
          <button
            type="button"
            onClick={onHide}
            aria-label="Sembunyikan"
            className="w-6 h-6 rounded-full flex items-center justify-center text-white/50 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Expanded card */}
      {expanded && (
        <div className="px-3 pb-3 pt-1 border-t border-white/10 space-y-2">
          <div className="text-[11px] text-[#65ff4a] truncate font-medium">
            {currentLyric || 'Ketuk untuk membuka pemutar penuh'}
          </div>
          <div className="space-y-1">
            <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#65ff4a] via-[#22d3ee] to-[#a855f7]"
                style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
              />
            </div>
            <div className="flex justify-between text-[9px] text-white/55 tabular-nums">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(track.duration)}</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-0.5">
            <button
              type="button"
              onClick={onToggleLike}
              aria-label="Favorit"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#65ff4a] text-[#65ff4a]' : 'text-white/70'}`} />
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Sebelumnya"
                className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 hover:bg-white/10 cursor-pointer"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label="Putar/Jeda"
                className="w-9 h-9 rounded-full zar-btn-neon flex items-center justify-center cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Berikutnya"
                className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 hover:bg-white/10 cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                onOpenPlayer();
              }}
              aria-label="Buka Player"
              className="px-2 py-1 rounded-lg text-[10px] font-semibold bg-white/10 hover:bg-white/20 text-white cursor-pointer flex items-center gap-0.5"
            >
              <ChevronUp className="w-3 h-3" /> Buka
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
