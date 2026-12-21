import React from 'react';
import {
  ChevronLeft,
  Heart,
  Home,
  Library,
  Pause,
  Play,
  Search,
  SkipForward,
  Sparkles,
  User,
  Wifi,
  BatteryCharging,
  Volume2,
} from 'lucide-react';
import { ScreenId, Track } from '../types/zar';
import { ZarLogoIcon } from './ZarLogo';

export const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label || 'Toggle'}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 cursor-pointer ${
      checked
        ? 'bg-gradient-to-r from-[#22c55e] to-[#65ff4a] border-[#65ff4a]/70 shadow-[0_0_12px_rgba(101,255,74,0.45)]'
        : 'bg-white/10 border-white/20'
    }`}
  >
    <span
      className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform duration-200 ${
        checked ? 'translate-x-5.5' : 'translate-x-1'
      }`}
    />
  </button>
);

export const WaveformBars: React.FC<{
  active: boolean;
  bars?: number;
  height?: number;
  color?: 'mixed' | 'neon' | 'purple';
  className?: string;
  speed?: number;
}> = ({ active, bars = 18, height = 28, color = 'mixed', className = '', speed = 1 }) => {
  const heights = React.useMemo(
    () => Array.from({ length: bars }, (_, i) => 0.35 + Math.abs(Math.sin(i * 0.72 + 1.1)) * 0.65),
    [bars]
  );

  return (
    <div
      className={`flex items-center justify-center gap-[3px] ${className}`}
      style={{ height }}
      aria-hidden="true"
    >
      {heights.map((h, i) => {
        const bg =
          color === 'neon'
            ? '#65ff4a'
            : color === 'purple'
              ? '#a855f7'
              : i % 3 === 0
                ? '#65ff4a'
                : i % 3 === 1
                  ? '#22d3ee'
                  : '#a855f7';
        return (
          <span
            key={i}
            className={`w-[3px] rounded-full transition-opacity ${active ? 'zar-wave-bar' : 'opacity-45'}`}
            style={{
              height: `${Math.round(h * 100)}%`,
              backgroundColor: bg,
              animationDelay: `${(i * 0.065) / Math.max(0.4, speed)}s`,
              animationDuration: `${(1.05 + (i % 4) * 0.14) / Math.max(0.4, speed)}s`,
            }}
          />
        );
      })}
    </div>
  );
};

export const TrackCover: React.FC<{
  track: Track;
  useCreator?: boolean;
  customPhotoUrl?: string | null;
  audioOnly?: boolean;
  className?: string;
  alt?: string;
}> = ({ track, useCreator = false, customPhotoUrl, audioOnly = false, className = '', alt }) => {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [track.id, useCreator, customPhotoUrl]);

  if (audioOnly) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#121826] to-[#1e1036] border border-white/10 ${className}`}
      >
        <Volume2 className="w-7 h-7 text-[#65ff4a]" />
        <span className="mt-1 text-[10px] text-white/60">Hanya Audio</span>
      </div>
    );
  }

  const src = customPhotoUrl || (useCreator ? track.creatorPhotoUrl : track.coverUrl) || track.coverUrl;

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl text-white font-display font-bold ${className}`}
        style={{
          background: `linear-gradient(135deg, ${track.palette[0]}, ${track.palette[1]}, ${track.palette[2]})`,
        }}
      >
        <ZarLogoIcon size={32} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || `${track.title} - ${track.artist}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};

export const PhoneStatusBar: React.FC<{ dark?: boolean }> = () => {
  const [clock, setClock] = React.useState('21:47');
  React.useEffect(() => {
    const update = () => {
      const now = new Date();
      setClock(
        `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
      );
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center justify-between px-5 pt-2.5 pb-1 text-[11px] font-semibold text-white/85 select-none shrink-0">
      <span className="tabular-nums">{clock}</span>
      <div className="w-16 h-4 rounded-full bg-black/80 border border-white/10" />
      <div className="flex items-center gap-1.5 text-white/80">
        <Wifi className="w-3.5 h-3.5 text-[#65ff4a]" />
        <BatteryCharging className="w-3.5 h-3.5" />
      </div>
    </div>
  );
};

export const ScreenHeader: React.FC<{
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}> = ({ title, subtitle, onBack, right }) => (
  <div className="flex items-center justify-between gap-2 px-4 pt-2 pb-2.5 shrink-0">
    <div className="flex items-center gap-2 min-w-0">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="w-9 h-9 rounded-full zar-glass flex items-center justify-center text-white/90 hover:text-[#65ff4a] transition cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      <div className="min-w-0">
        <h1 className="font-display text-[17px] font-bold tracking-tight text-white truncate">
          {title}
        </h1>
        {subtitle && <p className="text-[11px] text-white/60 truncate">{subtitle}</p>}
      </div>
    </div>
    {right && <div className="shrink-0">{right}</div>}
  </div>
);

export const MiniPlayerBar: React.FC<{
  track: Track;
  isPlaying: boolean;
  isLiked: boolean;
  audioOnly: boolean;
  progressPct: number;
  onOpenPlayer: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onToggleLike: () => void;
}> = ({
  track,
  isPlaying,
  isLiked,
  audioOnly,
  progressPct,
  onOpenPlayer,
  onTogglePlay,
  onNext,
  onToggleLike,
}) => (
  <div className="shrink-0">
    <div className="zar-glass-neon rounded-2xl p-2 flex items-center gap-2.5 relative overflow-hidden">
      <button
        type="button"
        onClick={onOpenPlayer}
        className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
      >
        <TrackCover track={track} audioOnly={audioOnly} className="w-10 h-10 rounded-xl shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold text-white truncate">{track.title}</div>
          <div className="text-[10px] text-white/65 truncate">{track.artist}</div>
        </div>
      </button>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onToggleLike}
          aria-label="Favorit"
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#65ff4a] text-[#65ff4a]' : 'text-white/75'}`} />
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Jeda' : 'Putar'}
          className="w-8 h-8 rounded-full zar-btn-neon flex items-center justify-center cursor-pointer"
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Berikutnya"
          className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>
      {/* thin progress line */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-[#65ff4a] via-[#22d3ee] to-[#a855f7] transition-all duration-300"
          style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
        />
      </div>
    </div>
  </div>
);

export const BottomNavBar: React.FC<{
  activeScreen: ScreenId;
  onNavigate: (s: ScreenId) => void;
  floating?: boolean;
}> = ({ activeScreen, onNavigate, floating = false }) => {
  const items: { id: ScreenId; label: string; icon: React.ReactNode }[] = [
    { id: 1, label: 'Beranda', icon: <Home className="w-5 h-5" /> },
    { id: 2, label: 'Cari', icon: <Search className="w-5 h-5" /> },
    { id: 5, label: 'Perpustakaan', icon: <Library className="w-5 h-5" /> },
    { id: 6, label: 'AI Agen', icon: <Sparkles className="w-5 h-5" /> },
    { id: 9, label: 'Profil', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <nav
      aria-label="Menu Utama"
      className={`${
        floating
          ? 'zar-glass-strong rounded-[28px] px-2 py-1.5 shadow-[0_14px_42px_rgba(0,0,0,0.75)] border border-white/15'
          : 'px-2 pt-1.5 pb-2.5 bg-[#070912]/90 backdrop-blur-xl border-t border-white/10'
      } grid grid-cols-5 gap-1 shrink-0`}
    >
      {items.map((item) => {
        const active = activeScreen === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-200 cursor-pointer ${
              active
                ? 'bg-gradient-to-br from-[#65ff4a]/22 via-[#22d3ee]/14 to-[#a855f7]/28 text-[#65ff4a] shadow-[0_0_18px_rgba(101,255,74,0.28),inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'text-white/50 hover:text-white/85'
            }`}
          >
            <span className={active ? 'drop-shadow-[0_0_8px_rgba(101,255,74,0.8)]' : ''}>
              {item.icon}
            </span>
            <span
              className={`mt-1 text-[10px] leading-none whitespace-nowrap truncate max-w-full ${
                active ? 'font-bold bg-gradient-to-r from-[#65ff4a] to-[#c084fc] bg-clip-text text-transparent' : 'font-medium'
              }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
