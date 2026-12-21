import React, { useRef, useState } from 'react';
import {
  Bell,
  Camera,
  Check,
  ChevronRight,
  Clock,
  Download,
  Heart,
  Image as ImageIcon,
  Info,
  Languages,
  ListMusic,
  Lock,
  LogOut,
  Mic,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Send,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Sliders,
  Sparkles,
  Trash2,
  Unlock,
  Volume2,
  Car,
  Radio,
  Scissors,
  BatteryCharging,
  CalendarClock,
  LayoutGrid,
  Zap,
} from 'lucide-react';
import {
  AppearanceConfig,
  ChatMessage,
  DynamicPlayerConfig,
  DynamicPositionPreset,
  LockCardBackground,
  MoodId,
  PlayerLayoutMode,
  ScreenId,
  Track,
  UserProfile,
} from '../types/zar';
import { formatTime } from '../services/lyricsService';
import { ScreenHeader, ToggleSwitch, TrackCover, WaveformBars } from '../components/SharedUI';
import { ZarLogoIcon } from '../components/ZarLogo';
import { DynamicIslandWidget } from '../components/DynamicIslandOverlay';
import { PWAInstallButton } from '../components/PWAInstallBanner';

/* =========================================================
   06 AI AGEN (Zero API Key Local Smart Assistant)
========================================================= */
export const AiAgentScreen: React.FC<{
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onExecuteAction: (msg: ChatMessage) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({ messages, onSendMessage, onExecuteAction, onNavigate }) => {
  const [input, setInput] = useState('');
  const quick = ['Buatkan playlist', 'Playlist galau', 'Lirik lagu ini', 'Lagu berhenti saat layar mati'];

  const submit = (text: string) => {
    const t = text.trim();
    if (!t) return;
    onSendMessage(t);
    setInput('');
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <ScreenHeader
        title="AI Agen"
        subtitle="Online • Selalu siap bantu"
        onBack={() => onNavigate(1)}
        right={
          <span className="text-[9px] font-semibold text-[#65ff4a] bg-[#65ff4a]/10 border border-[#65ff4a]/30 px-2 py-0.5 rounded-full">
            Tanpa Key
          </span>
        }
      />

      {/* Quick prompt chips */}
      <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto zar-no-scrollbar shrink-0">
        {quick.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => submit(q)}
            className="shrink-0 px-3 py-1.5 rounded-full zar-glass text-[10px] font-medium text-white/85 hover:text-[#65ff4a] cursor-pointer whitespace-nowrap"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto zar-scroll px-4 py-2 space-y-2.5">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                m.role === 'user'
                  ? 'bg-gradient-to-br from-[#22c55e] to-[#65ff4a] text-black font-medium'
                  : 'zar-glass text-white/90'
              }`}
            >
              {m.text}
              {m.actionLabel && m.role === 'agent' && (
                <button
                  type="button"
                  onClick={() => onExecuteAction(m)}
                  className="mt-2 block w-full py-1.5 px-3 rounded-xl zar-btn-neon text-[11px] font-bold text-center cursor-pointer"
                >
                  {m.actionLabel}
                </button>
              )}
            </div>
            <span className="mt-0.5 text-[9px] text-white/40 px-1 tabular-nums">{m.time}</span>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="px-4 pt-2 pb-2 shrink-0 space-y-1">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
          className="zar-glass-neon rounded-2xl px-3 py-1.5 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanya AI Agen apa saja..."
            className="flex-1 bg-transparent text-xs text-white placeholder:text-white/45 outline-none"
          />
          <button
            type="submit"
            aria-label="Kirim"
            className="w-8 h-8 rounded-full zar-btn-neon flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
        <p className="text-center text-[9px] text-white/45">
          Gratis • Tanpa Iklan • Tanpa API Key
        </p>
      </div>
    </div>
  );
};

/* =========================================================
   07 DYNAMIC PLAYER (ON/OFF + Full Customization Panel)
========================================================= */
export const DynamicPlayerScreen: React.FC<{
  config: DynamicPlayerConfig;
  track: Track;
  isPlaying: boolean;
  currentTime: number;
  currentLyric: string;
  isLiked: boolean;
  audioOnly: boolean;
  batterySaver: boolean;
  onChange: (next: DynamicPlayerConfig) => void;
  onReset: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleLike: () => void;
  onNavigate: (s: ScreenId) => void;
}> = ({
  config,
  track,
  isPlaying,
  currentTime,
  currentLyric,
  isLiked,
  audioOnly,
  batterySaver,
  onChange,
  onReset,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleLike,
  onNavigate,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);

  const patch = (p: Partial<DynamicPlayerConfig>) => onChange({ ...config, ...p });

  return (
    <div className="flex-1 overflow-y-auto zar-scroll flex flex-col">
      <ScreenHeader
        title="Dynamic Player"
        subtitle="Panel melayang seperti Dynamic Island"
        onBack={() => onNavigate(9)}
        right={
          <ToggleSwitch
            checked={config.enabled}
            onChange={(v) => patch({ enabled: v })}
            label="Aktifkan Dynamic Player"
          />
        }
      />

      <div className="px-4 pb-4 space-y-3">
        {/* Live Preview */}
        <div className="zar-glass rounded-3xl p-4 flex flex-col items-center justify-center gap-2 min-h-[118px] relative overflow-hidden">
          <div className="text-[10px] text-white/50">
            {config.enabled
              ? 'Pratinjau Aktif (Ketuk untuk memperbesar)'
              : 'OFF — Musik tetap jalan di notifikasi & lock screen'}
          </div>
          <DynamicIslandWidget
            track={track}
            config={config}
            isPlaying={isPlaying}
            currentTime={currentTime}
            currentLyric={currentLyric}
            isLiked={isLiked}
            audioOnly={audioOnly}
            batterySaver={batterySaver}
            inlinePreview
            onTogglePlay={onTogglePlay}
            onNext={onNext}
            onPrev={onPrev}
            onToggleLike={onToggleLike}
            onOpenPlayer={() => onNavigate(4)}
          />
        </div>

        {/* Ukuran */}
        <div className="zar-glass rounded-2xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">Ukuran</span>
            <span className="text-[#65ff4a] tabular-nums">{Math.round(config.scale * 100)}%</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(['kecil', 'sedang', 'besar'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => patch({ size: sz, scale: sz === 'kecil' ? 0.9 : sz === 'besar' ? 1.12 : 1 })}
                className={`py-1.5 rounded-xl text-[11px] font-semibold capitalize cursor-pointer ${
                  config.size === sz ? 'zar-btn-neon' : 'bg-white/5 text-white/75'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
          <input
            type="range"
            min={0.8}
            max={1.2}
            step={0.02}
            value={config.scale}
            onChange={(e) => patch({ scale: Number(e.target.value) })}
            className="w-full zar-range"
          />
        </div>

        {/* Rasio, Kemiringan, Kebulatan */}
        <div className="zar-glass rounded-2xl p-3 space-y-2.5 text-xs">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-white/85">Rasio (Sempit–Lebar)</span>
              <span className="text-[#65ff4a] tabular-nums">{config.ratio}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={config.ratio}
              onChange={(e) => patch({ ratio: Number(e.target.value) })}
              className="w-full zar-range"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-white/85">Kemiringan</span>
              <span className="text-[#a855f7] tabular-nums">{config.tilt}°</span>
            </div>
            <input
              type="range"
              min={-15}
              max={15}
              value={config.tilt}
              onChange={(e) => patch({ tilt: Number(e.target.value) })}
              className="w-full zar-range"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-white/85">Kebulatan (Kotak–Bulat)</span>
              <span className="text-[#22d3ee] tabular-nums">{config.roundness} px</span>
            </div>
            <input
              type="range"
              min={8}
              max={36}
              value={config.roundness}
              onChange={(e) => patch({ roundness: Number(e.target.value) })}
              className="w-full zar-range"
            />
          </div>
        </div>

        {/* Efek */}
        <div className="zar-glass rounded-2xl p-3 space-y-2 text-xs">
          <div className="font-semibold text-white">Efek</div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { label: 'Kaca', key: 'effectGlass' as const },
              { label: 'Neon', key: 'effectNeon' as const },
              { label: 'Bayangan', key: 'effectShadow' as const },
            ].map((ef) => (
              <button
                key={ef.key}
                type="button"
                onClick={() => patch({ [ef.key]: !config[ef.key] })}
                className={`py-1.5 rounded-xl text-[11px] font-semibold cursor-pointer ${
                  config[ef.key] ? 'zar-btn-purple' : 'bg-white/5 text-white/65'
                }`}
              >
                {ef.label}
              </button>
            ))}
          </div>
          <div className="flex justify-between text-[11px] text-white/65">
            <span>Kuat Efek</span>
            <span className="tabular-nums">{config.effectStrength}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={config.effectStrength}
            onChange={(e) => patch({ effectStrength: Number(e.target.value) })}
            className="w-full zar-range"
          />
        </div>

        {/* Animasi */}
        <div className="zar-glass rounded-2xl p-3 space-y-2 text-xs">
          <div className="font-semibold text-white">Animasi</div>
          <div className="grid grid-cols-4 gap-1">
            {(['gelombang', 'denyut', 'putar', 'mati'] as const).map((anim) => (
              <button
                key={anim}
                type="button"
                onClick={() => patch({ animation: anim })}
                className={`py-1.5 rounded-xl text-[10px] font-semibold capitalize cursor-pointer ${
                  config.animation === anim ? 'zar-btn-neon' : 'bg-white/5 text-white/70'
                }`}
              >
                {anim}
              </button>
            ))}
          </div>
          <div className="flex justify-between text-[11px] text-white/65">
            <span>Kecepatan</span>
            <span className="tabular-nums">{config.animationSpeed.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={config.animationSpeed}
            onChange={(e) => patch({ animationSpeed: Number(e.target.value) })}
            className="w-full zar-range"
          />
        </div>

        {/* Posisi */}
        <div className="zar-glass rounded-2xl p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white">Posisi</span>
            <span className="text-[10px] text-[#65ff4a] capitalize">
              {config.positionPreset || 'atas'}
            </span>
          </div>
          <p className="text-[10px] text-white/55">
            Geser bebas pakai jari atau mouse di layar, atau pilih posisi cepat:
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'bebas', label: 'Bebas' },
                { id: 'atas', label: 'Atas' },
                { id: 'tengah', label: 'Tengah' },
                { id: 'bawah', label: 'Bawah' },
                { id: 'kiri', label: 'Kiri' },
                { id: 'kanan', label: 'Kanan' },
              ] as { id: DynamicPositionPreset; label: string }[]
            ).map((pos) => (
              <button
                key={pos.id}
                type="button"
                onClick={() =>
                  patch({
                    positionPreset: pos.id,
                    ...(pos.id === 'atas' ? { posX: 0.5, posY: 0.02 } : {}),
                    ...(pos.id === 'tengah' ? { posX: 0.5, posY: 0.45 } : {}),
                    ...(pos.id === 'bawah' ? { posX: 0.5, posY: 1 } : {}),
                    ...(pos.id === 'kiri' ? { posX: 0, posY: 0.34 } : {}),
                    ...(pos.id === 'kanan' ? { posX: 1, posY: 0.34 } : {}),
                  })
                }
                className={`py-1.5 rounded-xl text-[11px] font-semibold cursor-pointer ${
                  (config.positionPreset || 'atas') === pos.id ? 'zar-btn-neon' : 'bg-white/5 text-white/75'
                }`}
              >
                {pos.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => patch({ positionPreset: 'atas', posX: 0.5, posY: 0.02 })}
            className="w-full py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#65ff4a]" /> Atur Ulang Posisi (Atas Tengah)
          </button>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setSavedNotice(true);
              setTimeout(() => setSavedNotice(false), 1800);
            }}
            className="py-2.5 rounded-full zar-btn-neon text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Check className="w-4 h-4" /> {savedNotice ? 'Tersimpan!' : 'Simpan'}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="py-2.5 rounded-full zar-glass text-xs font-semibold text-white flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Atur Ulang
          </button>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   08 LOCK SCREEN
========================================================= */
export const LockScreenView: React.FC<{
  track: Track;
  isPlaying: boolean;
  currentTime: number;
  currentLyric: string;
  appearance: AppearanceConfig;
  audioOnly: boolean;
  onSeek: (sec: number) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenAppearanceSheet: () => void;
  onUnlock: () => void;
  onRotateLandscape: () => void;
}> = ({
  track,
  isPlaying,
  currentTime,
  currentLyric,
  appearance,
  audioOnly,
  onSeek,
  onTogglePlay,
  onPrev,
  onNext,
  onOpenAppearanceSheet,
  onUnlock,
  onRotateLandscape,
}) => {
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  const dateStr = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  const useCreator = appearance.cardBackground === 'pencipta';
  const customPhoto = appearance.cardBackground === 'sendiri' ? appearance.customPhotoUrl : null;

  return (
    <div className="flex-1 flex flex-col justify-between px-5 pt-4 pb-5 relative overflow-hidden">
      {/* Subtle cover mist backdrop */}
      {!audioOnly && appearance.backdropMode === 'kabut' && (
        <div
          className="absolute inset-0 opacity-25 blur-3xl pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 42%, ${track.palette[0]}, ${track.palette[1]}, transparent 75%)`,
          }}
        />
      )}

      {/* Top Date & Big Clock */}
      <div className="relative text-center mt-2">
        <div className="flex justify-end mb-1">
          <button
            type="button"
            onClick={onRotateLandscape}
            className="px-2.5 py-1 rounded-full zar-glass text-[10px] text-[#65ff4a] flex items-center gap-1 cursor-pointer"
          >
            <RotateCw className="w-3 h-3" /> Kartu Kaca
          </button>
        </div>
        <div className="text-xs text-white/75 capitalize">{dateStr}</div>
        <div className="font-display text-6xl font-bold tracking-tight text-white tabular-nums mt-0.5">
          {timeStr}
        </div>
      </div>

      {/* Liquid Glass Music Card */}
      <div className="relative zar-glass-strong rounded-3xl p-4 space-y-3">
        <button
          type="button"
          onClick={onOpenAppearanceSheet}
          className="w-full flex flex-col items-center gap-2 cursor-pointer"
          title="Ketuk sampul untuk ubah tampilan Lock Screen"
        >
          <TrackCover
            track={track}
            useCreator={useCreator}
            customPhotoUrl={customPhoto}
            audioOnly={audioOnly}
            className="w-36 h-36 rounded-2xl shadow-2xl zar-border-glow"
          />
          <div className="text-center">
            <div className="font-display text-base font-bold text-white">{track.title}</div>
            <div className="text-xs text-white/65">{track.artist}</div>
          </div>
        </button>

        {appearance.showCurrentLine && (
          <div className="text-center text-[11px] text-[#65ff4a] font-medium truncate">
            {currentLyric}
          </div>
        )}

        <div className="space-y-1">
          <input
            type="range"
            min={0}
            max={track.duration || 100}
            value={currentTime}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="w-full zar-range"
          />
          <div className="flex justify-between text-[10px] text-white/55 tabular-nums">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(track.duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6">
          <button type="button" onClick={onPrev} className="text-white/85 cursor-pointer" aria-label="Sebelumnya">
            <SkipBack className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            className="w-12 h-12 rounded-full zar-btn-neon flex items-center justify-center cursor-pointer"
            aria-label={isPlaying ? 'Jeda' : 'Putar'}
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>
          <button type="button" onClick={onNext} className="text-white/85 cursor-pointer" aria-label="Berikutnya">
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 pt-0.5">
          <ZarLogoIcon size={16} />
          <span className="text-[10px] text-white/60">ZarMusic • Tanpa Jeda</span>
        </div>
      </div>

      {/* Swipe up unlock */}
      <button
        type="button"
        onClick={onUnlock}
        className="relative flex flex-col items-center gap-1 text-white/75 hover:text-[#65ff4a] cursor-pointer"
      >
        <Unlock className="w-4 h-4" />
        <span className="text-[11px] font-medium">Geser ke atas untuk membuka</span>
        <div className="w-24 h-1 rounded-full bg-white/35 mt-1" />
      </button>
    </div>
  );
};

/* =========================================================
   09 PROFIL
========================================================= */
export const ProfileScreen: React.FC<{
  profile: UserProfile;
  dynamicEnabled: boolean;
  notifications: boolean;
  darkMode: boolean;
  quality: string;
  usedMB: number;
  onUpdateProfile: (p: Partial<UserProfile>) => void;
  onToggleSetting: (key: 'notifications' | 'darkMode') => void;
  onCycleQuality: () => void;
  onLogout: () => void;
  onNavigate: (s: ScreenId) => void;
}> = ({
  profile,
  dynamicEnabled,
  notifications,
  darkMode,
  quality,
  usedMB,
  onUpdateProfile,
  onToggleSetting,
  onCycleQuality,
  onLogout,
  onNavigate,
}) => {
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [emailDraft, setEmailDraft] = useState(profile.email);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfile({ photoUrl: reader.result, isLoggedIn: true });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex-1 overflow-y-auto zar-scroll px-4 pt-2 pb-3 space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-bold text-white">Profil</h1>
        <button
          type="button"
          onClick={() => onNavigate(10)}
          className="text-[11px] text-[#65ff4a] font-medium cursor-pointer flex items-center gap-1"
        >
          <Sliders className="w-3.5 h-3.5" /> Tampilan
        </button>
      </div>

      {/* User card */}
      <div className="zar-glass-neon rounded-3xl p-3.5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => photoInputRef.current?.click()}
          className="relative w-14 h-14 rounded-full overflow-hidden bg-black/50 zar-border-glow flex items-center justify-center shrink-0 cursor-pointer"
        >
          {profile.photoUrl ? (
            <img src={profile.photoUrl} alt={profile.name} className="w-full h-full object-cover" />
          ) : (
            <ZarLogoIcon size={40} />
          )}
          <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-[#65ff4a] text-black flex items-center justify-center">
            <Camera className="w-3 h-3" />
          </span>
        </button>
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
          className="hidden"
        />
        <div className="min-w-0 flex-1">
          <div className="font-display text-base font-bold text-white truncate">{profile.name}</div>
          <div className="text-[11px] text-white/60 truncate">{profile.email}</div>
          <div className="text-[10px] font-semibold text-[#65ff4a] mt-0.5">
            Premium Gratis • Tanpa Iklan
          </div>
        </div>
        {profile.isLoggedIn ? (
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="px-2.5 py-1.5 rounded-xl zar-glass text-[10px] font-semibold text-white cursor-pointer"
          >
            Edit
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              onUpdateProfile({ isLoggedIn: true, name: 'Rizky Pratama', email: 'rizky@zarmusic.id' });
              setNameDraft('Rizky Pratama');
              setEmailDraft('rizky@zarmusic.id');
            }}
            className="px-3 py-1.5 rounded-full zar-btn-neon text-[10px] font-bold cursor-pointer"
          >
            Masuk
          </button>
        )}
      </div>

      {/* Edit Profile inline form */}
      {editing && (
        <div className="zar-glass rounded-2xl p-3 space-y-2">
          <input
            type="text"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            placeholder="Nama tampilan"
            className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white outline-none"
          />
          <input
            type="email"
            value={emailDraft}
            onChange={(e) => setEmailDraft(e.target.value)}
            placeholder="Email"
            className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white outline-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                onUpdateProfile({ name: nameDraft.trim() || 'Pengguna ZarMusic', email: emailDraft.trim() || 'user@zarmusic.local' });
                setEditing(false);
              }}
              className="flex-1 py-2 rounded-xl zar-btn-neon text-xs font-bold cursor-pointer"
            >
              Simpan Profil
            </button>
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="px-3 py-2 rounded-xl zar-glass text-xs text-white cursor-pointer"
            >
              Ganti Foto
            </button>
          </div>
        </div>
      )}

      {/* Install ZarMusic App cleanly inside Profil */}
      <div className="flex items-center justify-between gap-2 zar-glass rounded-2xl px-3.5 py-2.5">
        <div className="min-w-0">
          <div className="text-xs font-bold text-white">Pasang di Layar Utama</div>
          <div className="text-[10px] text-white/55">Buka layar penuh & offline</div>
        </div>
        <PWAInstallButton compact />
      </div>

      {/* Fitur Pintar Quick Launcher (12-21) */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold text-white/65 px-1">Fitur ZarMusic Lengkap</div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: 'Widget', s: 12 as ScreenId, icon: <LayoutGrid className="w-3.5 h-3.5 text-[#65ff4a]" /> },
            { label: 'Senandung', s: 13 as ScreenId, icon: <Mic className="w-3.5 h-3.5 text-[#a855f7]" /> },
            { label: 'Terjemahan', s: 14 as ScreenId, icon: <Languages className="w-3.5 h-3.5 text-[#22d3ee]" /> },
            { label: 'Mode Mobil', s: 15 as ScreenId, icon: <Car className="w-3.5 h-3.5 text-[#65ff4a]" /> },
            { label: 'AI DJ', s: 16 as ScreenId, icon: <Radio className="w-3.5 h-3.5 text-[#f472b6]" /> },
            { label: 'Karaoke', s: 17 as ScreenId, icon: <Sparkles className="w-3.5 h-3.5 text-[#fbbf24]" /> },
            { label: 'Download', s: 18 as ScreenId, icon: <Download className="w-3.5 h-3.5 text-[#22d3ee]" /> },
            { label: 'Potong Klip', s: 19 as ScreenId, icon: <Scissors className="w-3.5 h-3.5 text-[#a855f7]" /> },
            { label: 'Mode Hemat', s: 20 as ScreenId, icon: <BatteryCharging className="w-3.5 h-3.5 text-[#65ff4a]" /> },
          ].map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => onNavigate(f.s)}
              className="zar-glass rounded-xl py-2 px-1 flex flex-col items-center gap-1 text-[10px] font-medium text-white/85 hover:border-[#65ff4a]/40 cursor-pointer"
            >
              {f.icon}
              <span>{f.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main settings rows */}
      <div className="zar-glass rounded-2xl divide-y divide-white/10">
        <button type="button" onClick={() => onNavigate(7)} className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs cursor-pointer">
          <span className="flex items-center gap-2.5 text-white"><Zap className="w-4 h-4 text-[#65ff4a]" /> Dynamic Player</span>
          <span className="flex items-center gap-1 text-[#65ff4a] font-semibold">
            {dynamicEnabled ? 'ON' : 'OFF'} <ChevronRight className="w-4 h-4 text-white/40" />
          </span>
        </button>
        <button type="button" onClick={() => onNavigate(21)} className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs cursor-pointer">
          <span className="flex items-center gap-2.5 text-white"><CalendarClock className="w-4 h-4 text-[#a855f7]" /> Jadwal Playlist</span>
          <ChevronRight className="w-4 h-4 text-white/40" />
        </button>
        <button type="button" onClick={() => onNavigate(8)} className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs cursor-pointer">
          <span className="flex items-center gap-2.5 text-white"><Lock className="w-4 h-4 text-[#22d3ee]" /> Lock Screen</span>
          <ChevronRight className="w-4 h-4 text-white/40" />
        </button>
        <div className="px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2.5 text-white"><Bell className="w-4 h-4 text-white/70" /> Notifikasi</span>
          <ToggleSwitch checked={notifications} onChange={() => onToggleSetting('notifications')} />
        </div>
        <div className="px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2.5 text-white"><Moon className="w-4 h-4 text-white/70" /> Mode Gelap</span>
          <ToggleSwitch checked={darkMode} onChange={() => onToggleSetting('darkMode')} />
        </div>
        <button type="button" onClick={onCycleQuality} className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs cursor-pointer">
          <span className="flex items-center gap-2.5 text-white"><Sliders className="w-4 h-4 text-white/70" /> Kualitas</span>
          <span className="text-[#65ff4a] font-medium">{quality}</span>
        </button>
        <div className="px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2.5 text-white"><ListMusic className="w-4 h-4 text-white/70" /> Penyimpanan</span>
          <span className="text-white/60 tabular-nums">{usedMB} MB lokal</span>
        </div>
        <div className="px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2.5 text-white"><ShieldCheck className="w-4 h-4 text-[#65ff4a]" /> Tanpa Iklan Selamanya</span>
          <span className="text-[#65ff4a] font-semibold">Aktif</span>
        </div>
        <div className="px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2.5 text-white"><Info className="w-4 h-4 text-[#a855f7]" /> Tanpa API Key</span>
          <span className="text-white/65">100% Gratis</span>
        </div>
      </div>

      {profile.isLoggedIn && (
        <button
          type="button"
          onClick={onLogout}
          className="w-full py-2.5 rounded-2xl zar-glass text-xs font-semibold text-rose-400 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Keluar
        </button>
      )}
    </div>
  );
};

/* =========================================================
   10 TAMPILAN LOCK SCREEN (also reusable as Bottom Sheet)
========================================================= */
export const AppearancePanelContent: React.FC<{
  appearance: AppearanceConfig;
  track: Track;
  onUpdate: (patch: Partial<AppearanceConfig>) => void;
  onOpenLandscape: () => void;
  onClose?: () => void;
}> = ({ appearance, track, onUpdate, onOpenLandscape, onClose }) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [separating, setSeparating] = useState(false);

  const triggerDepth = (next: boolean) => {
    onUpdate({ depthEffect: next });
    if (next) {
      setSeparating(true);
      let pct = 20;
      onUpdate({ depthEffect: true, depthProgress: pct });
      const iv = setInterval(() => {
        pct += 25;
        if (pct >= 100) {
          clearInterval(iv);
          onUpdate({ depthEffect: true, depthProgress: 100 });
          setSeparating(false);
        } else {
          onUpdate({ depthEffect: true, depthProgress: pct });
        }
      }, 260);
    }
  };

  const handleCustomPhoto = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdate({ customPhotoUrl: reader.result, cardBackground: 'sendiri' });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3 text-xs">
      {/* Layout Modes */}
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: 'tegak', label: 'Tegak' },
            { id: 'klasik', label: 'Klasik' },
            { id: 'kartu-kaca', label: 'Kartu Kaca' },
          ] as { id: PlayerLayoutMode; label: string }[]
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              onUpdate({ layout: m.id });
              if (m.id === 'kartu-kaca') onOpenLandscape();
            }}
            className={`py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
              appearance.layout === m.id ? 'zar-btn-neon' : 'zar-glass text-white/80'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Latar Pemutar */}
      <div className="zar-glass rounded-2xl p-3 space-y-2">
        <div className="font-semibold text-white">Latar pemutar</div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onUpdate({ backdropMode: 'kabut' })}
            className={`py-1.5 rounded-xl font-semibold cursor-pointer ${
              appearance.backdropMode === 'kabut' ? 'zar-btn-purple' : 'bg-white/5 text-white/70'
            }`}
          >
            Kabut sampul
          </button>
          <button
            type="button"
            onClick={() => onUpdate({ backdropMode: 'polos' })}
            className={`py-1.5 rounded-xl font-semibold cursor-pointer ${
              appearance.backdropMode === 'polos' ? 'zar-btn-purple' : 'bg-white/5 text-white/70'
            }`}
          >
            Warna polos
          </button>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-white/80">Kata di sampul</span>
          <ToggleSwitch checked={appearance.wordOnCover} onChange={(v) => onUpdate({ wordOnCover: v })} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-white/80">Baris sekarang</span>
          <ToggleSwitch checked={appearance.showCurrentLine} onChange={(v) => onUpdate({ showCurrentLine: v })} />
        </div>
      </div>

      {/* Latar Kartu */}
      <div className="zar-glass rounded-2xl p-3 space-y-2">
        <div className="font-semibold text-white">Latar kartu (ikut warna tema foto)</div>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'sampul', label: 'Sampul' },
              { id: 'pencipta', label: 'Foto Pencipta' },
              { id: 'sendiri', label: 'Foto Sendiri' },
            ] as { id: LockCardBackground; label: string }[]
          ).map((bg) => (
            <button
              key={bg.id}
              type="button"
              onClick={() => onUpdate({ cardBackground: bg.id })}
              className={`py-1.5 px-1 rounded-xl text-[10px] font-semibold cursor-pointer ${
                appearance.cardBackground === bg.id ? 'zar-btn-neon' : 'bg-white/5 text-white/75'
              }`}
            >
              {bg.label}
            </button>
          ))}
        </div>

        {/* Upload / Remove own photo */}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleCustomPhoto(e.target.files?.[0])}
          className="hidden"
        />
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium flex items-center justify-center gap-1 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#65ff4a]" /> Ganti Foto
          </button>
          {appearance.customPhotoUrl && (
            <button
              type="button"
              onClick={() => onUpdate({ customPhotoUrl: null, cardBackground: 'pencipta' })}
              className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-300 font-medium flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Hapus
            </button>
          )}
        </div>

        {/* Dynamic theme preview swatches */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-[10px] text-white/60">Tema warna foto pencipta</span>
          <div className="flex gap-1.5">
            {track.palette.map((c, idx) => (
              <span
                key={idx}
                className="w-4 h-4 rounded-full border border-white/25"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Efek Kedalaman & Gerak 3D */}
      <div className="zar-glass rounded-2xl p-3 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold text-white">Efek kedalaman</div>
            <div className="text-[10px] text-white/55">
              {separating
                ? `Memisahkan orang ${appearance.depthProgress}%...`
                : appearance.depthEffect
                  ? 'Sudah dipisahkan (100%)'
                  : 'Nonaktif'}
            </div>
          </div>
          <ToggleSwitch checked={appearance.depthEffect} onChange={triggerDepth} />
        </div>
        {separating && (
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#65ff4a] to-[#a855f7] transition-all"
                style={{ width: `${appearance.depthProgress}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setSeparating(false);
                onUpdate({ depthProgress: 100 });
              }}
              className="text-[10px] text-[#65ff4a] cursor-pointer"
            >
              Lewati
            </button>
          </div>
        )}
        <div className="flex items-center justify-between pt-1 border-t border-white/10">
          <div>
            <div className="font-semibold text-white">Gerak 3D</div>
            <div className="text-[10px] text-white/55">Ikuti kemiringan layar / kursor</div>
          </div>
          <ToggleSwitch checked={appearance.motion3D} onChange={(v) => onUpdate({ motion3D: v })} />
        </div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-full zar-btn-neon text-xs font-bold cursor-pointer"
        >
          Terapkan & Tutup
        </button>
      )}
    </div>
  );
};

export const AppearanceScreen: React.FC<{
  appearance: AppearanceConfig;
  track: Track;
  onUpdate: (patch: Partial<AppearanceConfig>) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({ appearance, track, onUpdate, onNavigate }) => (
  <div className="flex-1 flex flex-col overflow-y-auto zar-scroll">
    <ScreenHeader
      title="Tampilan Lock Screen"
      subtitle="Tegak, Klasik, atau Kartu Kaca"
      onBack={() => onNavigate(8)}
    />
    <div className="px-4 pb-4">
      <AppearancePanelContent
        appearance={appearance}
        track={track}
        onUpdate={onUpdate}
        onOpenLandscape={() => onNavigate(11)}
      />
    </div>
  </div>
);

/* =========================================================
   11 LOCK KARTU KACA (LANDSCAPE GLASS CARD)
========================================================= */
export const LockGlassCardLandscape: React.FC<{
  track: Track;
  queue: Track[];
  isPlaying: boolean;
  currentTime: number;
  isLiked: boolean;
  volume: number;
  appearance: AppearanceConfig;
  audioOnly: boolean;
  onSeek: (sec: number) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onPlayTrack: (t: Track) => void;
  onToggleLike: () => void;
  onVolumeChange: (v: number) => void;
  onUpdateAppearance: (p: Partial<AppearanceConfig>) => void;
  onUnlock: () => void;
  onNavigate: (s: ScreenId) => void;
}> = ({
  track,
  queue,
  isPlaying,
  currentTime,
  isLiked,
  volume,
  appearance,
  audioOnly,
  onSeek,
  onTogglePlay,
  onPrev,
  onNext,
  onPlayTrack,
  onToggleLike,
  onVolumeChange,
  onUpdateAppearance,
  onUnlock,
  onNavigate,
}) => {
  const [rightTab, setRightTab] = useState<'lirik' | 'berikutnya'>('lirik');
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  const customPhoto = appearance.cardBackground === 'sendiri' ? appearance.customPhotoUrl : null;
  const activeLyricIdx = Math.max(
    0,
    track.lyrics.findIndex((l, i) => {
      const next = track.lyrics[i + 1];
      return currentTime >= l.time && (!next || currentTime < next.time);
    })
  );

  return (
    <div
      className="flex-1 flex flex-col p-3 relative overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 45%, ${track.palette[0]}44 0%, ${track.palette[1]}33 48%, #05060b 100%)`,
      }}
    >
      {/* Top micro bar */}
      <div className="flex items-center justify-between text-[10px] text-white/75 mb-2 px-1 shrink-0">
        <span className="font-mono-num font-semibold">{timeStr}</span>
        <span className="text-[#65ff4a] font-semibold">Lock Kartu Kaca • Tanpa Jeda</span>
        <button
          type="button"
          onClick={() => onNavigate(8)}
          className="px-2 py-0.5 rounded-full zar-glass text-[10px] text-white cursor-pointer flex items-center gap-1"
        >
          <RotateCcw className="w-2.5 h-2.5" /> Tegak
        </button>
      </div>

      {/* 3-Column Glass Card Landscape Layout */}
      <div className="flex-1 grid grid-cols-12 gap-2.5 min-h-0">
        {/* LEFT CARD: Controls */}
        <div className="col-span-4 zar-glass-strong rounded-2xl p-2.5 flex flex-col justify-between min-h-0">
          <div className="flex items-center gap-2">
            <TrackCover track={track} audioOnly={audioOnly} className="w-11 h-11 rounded-xl shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate">{track.title}</div>
              <div className="text-[10px] text-white/60 truncate">{track.artist}</div>
            </div>
            <button type="button" onClick={onToggleLike} className="cursor-pointer shrink-0">
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#65ff4a] text-[#65ff4a]' : 'text-white/60'}`} />
            </button>
          </div>

          <div className="flex items-center gap-1">
            {(['audio', 'video'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onUpdateAppearance({ audioVideoMode: m })}
                className={`px-2 py-0.5 rounded-full text-[9px] font-semibold capitalize cursor-pointer ${
                  appearance.audioVideoMode === m ? 'zar-btn-neon' : 'bg-white/10 text-white/70'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <WaveformBars active={isPlaying} bars={16} height={22} />

          <div className="space-y-1">
            <input
              type="range"
              min={0}
              max={track.duration || 100}
              value={currentTime}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="w-full zar-range"
            />
            <div className="flex justify-between text-[9px] text-white/55 tabular-nums">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(track.duration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button type="button" onClick={onPrev} className="text-white/80 cursor-pointer">
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              className="w-10 h-10 rounded-full zar-btn-neon flex items-center justify-center cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </button>
            <button type="button" onClick={onNext} className="text-white/80 cursor-pointer">
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <Volume2 className="w-3 h-3 text-white/60 shrink-0" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              className="w-full zar-range"
            />
          </div>
        </div>

        {/* CENTER: Creator / Custom Portrait */}
        <div className="col-span-4 rounded-2xl overflow-hidden zar-border-glow relative min-h-0">
          <TrackCover
            track={track}
            useCreator={appearance.cardBackground !== 'sampul'}
            customPhotoUrl={customPhoto}
            audioOnly={audioOnly}
            className="w-full h-full"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2.5 text-center">
            <div className="text-xs font-bold text-white truncate">{track.artist}</div>
            <div className="text-[9px] text-[#65ff4a]">Tema foto pencipta</div>
          </div>
        </div>

        {/* RIGHT: Lirik | Berikutnya */}
        <div className="col-span-4 zar-glass-strong rounded-2xl p-2.5 flex flex-col min-h-0">
          <div className="flex gap-1 mb-2 shrink-0">
            <button
              type="button"
              onClick={() => setRightTab('lirik')}
              className={`flex-1 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                rightTab === 'lirik' ? 'zar-btn-neon' : 'bg-white/5 text-white/65'
              }`}
            >
              Lirik
            </button>
            <button
              type="button"
              onClick={() => setRightTab('berikutnya')}
              className={`flex-1 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                rightTab === 'berikutnya' ? 'zar-btn-neon' : 'bg-white/5 text-white/65'
              }`}
            >
              Berikutnya
            </button>
          </div>

          <div className="flex-1 overflow-y-auto zar-scroll space-y-1.5 pr-1">
            {rightTab === 'lirik'
              ? track.lyrics.map((l, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSeek(l.time)}
                    className={`block w-full text-left transition cursor-pointer ${
                      idx === activeLyricIdx
                        ? 'text-xs font-bold text-[#65ff4a]'
                        : 'text-[10px] text-white/45 hover:text-white/75'
                    }`}
                  >
                    {l.text}
                  </button>
                ))
              : queue.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onPlayTrack(q)}
                    className={`w-full flex items-center gap-2 p-1 rounded-xl text-left cursor-pointer ${
                      q.id === track.id ? 'bg-[#65ff4a]/15' : 'hover:bg-white/5'
                    }`}
                  >
                    <TrackCover track={q} audioOnly={audioOnly} className="w-7 h-7 rounded-lg shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold text-white truncate">{q.title}</div>
                      <div className="text-[9px] text-white/55 truncate">{q.artist}</div>
                    </div>
                  </button>
                ))}
          </div>

          {/* Bottom quick tools */}
          <div className="flex items-center justify-around pt-1.5 border-t border-white/10 mt-1 shrink-0">
            <button type="button" onClick={() => onNavigate(17)} aria-label="Karaoke" className="text-white/70 hover:text-[#65ff4a] cursor-pointer">
              <Mic className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => onNavigate(19)} aria-label="Bagikan" className="text-white/70 hover:text-[#65ff4a] cursor-pointer">
              <Scissors className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => onNavigate(21)} aria-label="Timer/Jadwal" className="text-white/70 hover:text-[#65ff4a] cursor-pointer">
              <Clock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Footer unlock hint */}
      <button
        type="button"
        onClick={onUnlock}
        className="mt-2 text-center text-[10px] text-white/65 hover:text-[#65ff4a] cursor-pointer shrink-0"
      >
        Geser ke atas untuk membuka • Tanpa Jeda
      </button>
    </div>
  );
};
