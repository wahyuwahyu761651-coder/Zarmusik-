import React, { useEffect, useRef, useState } from 'react';
import { Heart, Pause, Play, SkipBack, SkipForward, ChevronUp, X, GripHorizontal } from 'lucide-react';
import { DynamicPlayerConfig, DynamicPositionPreset, Track } from '../types/zar';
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
  onPositionChange?: (patch: { positionPreset: DynamicPositionPreset; posX: number; posY: number }) => void;
}

const SAFE_TOP = 10;
const SAFE_BOTTOM_CLEARANCE = 112; // Leaves room above floating bottom nav + mini player
const SAFE_SIDE = 10;

function computeAnchorCoords(
  preset: DynamicPositionPreset,
  posX: number,
  posY: number,
  w: number,
  h: number
): { left: number; top: number } {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
  const maxLeft = Math.max(SAFE_SIDE, vw - w - SAFE_SIDE);
  const maxTop = Math.max(SAFE_TOP, vh - h - SAFE_BOTTOM_CLEARANCE);

  switch (preset) {
    case 'atas':
      return { left: Math.round((vw - w) / 2), top: SAFE_TOP };
    case 'tengah':
      return { left: Math.round((vw - w) / 2), top: Math.round(Math.max(SAFE_TOP, (vh - h - 40) / 2)) };
    case 'bawah':
      return { left: Math.round((vw - w) / 2), top: maxTop };
    case 'kiri':
      return { left: SAFE_SIDE, top: Math.round(Math.min(maxTop, Math.max(SAFE_TOP, vh * 0.34))) };
    case 'kanan':
      return { left: maxLeft, top: Math.round(Math.min(maxTop, Math.max(SAFE_TOP, vh * 0.34))) };
    case 'bebas':
    default: {
      const lx = SAFE_SIDE + Math.max(0, Math.min(1, posX)) * Math.max(0, maxLeft - SAFE_SIDE);
      const ty = SAFE_TOP + Math.max(0, Math.min(1, posY)) * Math.max(0, maxTop - SAFE_TOP);
      return { left: Math.round(lx), top: Math.round(ty) };
    }
  }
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
  onPositionChange,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragCoords, setDragCoords] = useState<{ left: number; top: number } | null>(null);
  const [viewportTick, setViewportTick] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    moved: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef(false);

  useEffect(() => {
    if (inlinePreview) return;
    const onResize = () => setViewportTick((t) => t + 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [inlinePreview]);

  const widthPx =
    config.size === 'kecil' ? 236 : config.size === 'besar' ? 320 : 276;
  const ratioBoost = ((config.ratio - 50) / 50) * 34;
  const finalWidth = Math.max(206, Math.min(344, widthPx + ratioBoost));
  const estHeight = expanded ? 156 : 52;
  const strength = config.effectStrength / 100;
  const animate = !batterySaver && isPlaying && config.animation !== 'mati';
  const pct = track.duration > 0 ? (currentTime / track.duration) * 100 : 0;

  const anchor = computeAnchorCoords(
    config.positionPreset || 'atas',
    typeof config.posX === 'number' ? config.posX : 0.5,
    typeof config.posY === 'number' ? config.posY : 0.02,
    Math.min(finalWidth, (typeof window !== 'undefined' ? window.innerWidth : 400) - SAFE_SIDE * 2),
    estHeight
  );
  // reference viewportTick so resize recomputes position
  void viewportTick;

  const activeLeft = dragCoords ? dragCoords.left : anchor.left;
  const activeTop = dragCoords ? dragCoords.top : anchor.top;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (inlinePreview) return;
    // Do not start drag on interactive buttons
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: rect.left,
      origTop: rect.top,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStartRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (!st.moved && Math.hypot(dx, dy) < 8) return;

    if (!st.moved) {
      st.moved = true;
      setDragging(true);
    }

    const rect = rootRef.current?.getBoundingClientRect();
    const w = rect?.width || finalWidth;
    const h = rect?.height || estHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxLeft = Math.max(SAFE_SIDE, vw - w - SAFE_SIDE);
    const maxTop = Math.max(SAFE_TOP, vh - h - SAFE_BOTTOM_CLEARANCE);

    const nextLeft = Math.min(maxLeft, Math.max(SAFE_SIDE, st.origLeft + dx));
    const nextTop = Math.min(maxTop, Math.max(SAFE_TOP, st.origTop + dy));
    setDragCoords({ left: nextLeft, top: nextTop });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStartRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    dragStartRef.current = null;

    if (!st.moved) {
      // Clean tap -> let button / expand toggle fire naturally
      return;
    }

    suppressNextClickRef.current = true;
    setTimeout(() => { suppressNextClickRef.current = false; }, 120);

    const rect = rootRef.current?.getBoundingClientRect();
    const w = rect?.width || finalWidth;
    const h = rect?.height || estHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxLeft = Math.max(SAFE_SIDE, vw - w - SAFE_SIDE);
    const maxTop = Math.max(SAFE_TOP, vh - h - SAFE_BOTTOM_CLEARANCE);

    const curLeft = dragCoords ? dragCoords.left : st.origLeft;
    const curTop = dragCoords ? dragCoords.top : st.origTop;

    // Gentle magnetic snap to nearest horizontal edge (left / center / right)
    const centerX = curLeft + w / 2;
    let snappedLeft = curLeft;
    if (centerX < vw * 0.28) {
      snappedLeft = SAFE_SIDE;
    } else if (centerX > vw * 0.72) {
      snappedLeft = maxLeft;
    } else if (Math.abs(centerX - vw / 2) < vw * 0.14) {
      snappedLeft = Math.round((vw - w) / 2);
    }

    const snappedTop = Math.min(maxTop, Math.max(SAFE_TOP, curTop));
    const normX = maxLeft > SAFE_SIDE ? (snappedLeft - SAFE_SIDE) / (maxLeft - SAFE_SIDE) : 0.5;
    const normY = maxTop > SAFE_TOP ? (snappedTop - SAFE_TOP) / (maxTop - SAFE_TOP) : 0;

    setDragging(false);
    setDragCoords(null);
    onPositionChange?.({
      positionPreset: 'bebas',
      posX: Math.max(0, Math.min(1, normX)),
      posY: Math.max(0, Math.min(1, normY)),
    });
  };

  const toggleExpandSafe = () => {
    if (suppressNextClickRef.current) return;
    setExpanded((v) => !v);
  };

  const boxStyle: React.CSSProperties = {
    width: inlinePreview ? '100%' : Math.min(finalWidth, (typeof window !== 'undefined' ? window.innerWidth : 400) - SAFE_SIDE * 2),
    maxWidth: inlinePreview ? 330 : 'calc(100vw - 20px)',
    borderRadius: expanded ? Math.max(20, config.roundness) : config.roundness,
    transform: `scale(${dragging ? config.scale * 1.06 : config.scale}) rotate(${dragging ? 0 : config.tilt}deg)`,
    background: config.effectGlass
      ? `linear-gradient(145deg, rgba(16,22,38,${0.66 + strength * 0.26}), rgba(18,10,34,${0.74 + strength * 0.2}))`
      : '#090b12',
    border: config.effectNeon
      ? `1px solid rgba(101, 255, 74, ${dragging ? 0.85 : 0.28 + strength * 0.48})`
      : '1px solid rgba(255,255,255,0.18)',
    boxShadow:
      dragging
        ? '0 22px 54px rgba(0,0,0,0.78), 0 0 32px rgba(101,255,74,0.42), 0 0 42px rgba(168,85,247,0.42)'
        : config.effectShadow
          ? `0 ${8 + strength * 14}px ${22 + strength * 24}px rgba(0,0,0,0.65)${
              config.effectNeon
                ? `, 0 0 ${12 + strength * 20}px rgba(101,255,74,${0.18 + strength * 0.24}), 0 0 ${16 + strength * 22}px rgba(168,85,247,${0.16 + strength * 0.26})`
                : ''
            }`
          : 'none',
    backdropFilter: config.effectGlass && !batterySaver ? `blur(${14 + strength * 16}px)` : undefined,
    ...(inlinePreview
      ? {}
      : {
          position: 'fixed' as const,
          left: activeLeft,
          top: activeTop,
          zIndex: 60,
          touchAction: 'none' as const,
          transition: dragging
            ? 'transform 120ms ease, box-shadow 120ms ease, border-color 120ms ease'
            : 'left 260ms cubic-bezier(0.16, 1, 0.3, 1), top 260ms cubic-bezier(0.16, 1, 0.3, 1), transform 180ms ease, box-shadow 180ms ease',
        }),
  };

  return (
    <div
      ref={rootRef}
      style={boxStyle}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`text-white select-none overflow-hidden ${!inlinePreview ? 'cursor-grab active:cursor-grabbing' : ''} ${
        !dragging && animate && config.animation === 'denyut' ? 'zar-anim-pulse' : ''
      }`}
    >
      {/* Compact bar */}
      <div className="flex items-center gap-2 px-2.5 py-1.5">
        {!inlinePreview && (
          <GripHorizontal className="w-3.5 h-3.5 text-white/35 shrink-0 pointer-events-none" />
        )}
        <button
          type="button"
          onClick={toggleExpandSafe}
          className={`shrink-0 rounded-full overflow-hidden cursor-pointer ${
            animate && config.animation === 'putar' ? 'zar-anim-spin' : ''
          }`}
          aria-label={expanded ? 'Kecilkan Dynamic Player' : 'Perbesar Dynamic Player'}
        >
          <TrackCover track={track} audioOnly={audioOnly} className="w-8 h-8 rounded-full" />
        </button>

        <button
          type="button"
          onClick={toggleExpandSafe}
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
            className="shrink-0 pointer-events-none"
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
            className="w-6 h-6 rounded-full flex items-center justify-center text-white/50 hover:text-white cursor-pointer shrink-0"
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
