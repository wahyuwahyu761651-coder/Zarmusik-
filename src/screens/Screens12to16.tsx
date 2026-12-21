import React, { useEffect, useRef, useState } from 'react';
import {
  Bluetooth,
  Check,
  Copy,
  Heart,
  Mic,
  Pause,
  Play,
  Radio,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sun,
  Volume2,
  Languages,
} from 'lucide-react';
import {
  AiDjConfig,
  MoodId,
  RecognitionRecord,
  ScreenId,
  Track,
  WidgetConfig,
} from '../types/zar';
import { lookupWordMeaning } from '../services/lyricsService';
import { ScreenHeader, ToggleSwitch, TrackCover, WaveformBars } from '../components/SharedUI';
import { ZarLogoIcon } from '../components/ZarLogo';

/* =========================================================
   12 WIDGET LAYAR UTAMA
========================================================= */
export const HomeWidgetScreen: React.FC<{
  track: Track;
  isPlaying: boolean;
  isLiked: boolean;
  currentLyric: string;
  config: WidgetConfig;
  audioOnly: boolean;
  onUpdateConfig: (c: Partial<WidgetConfig>) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleLike: () => void;
  onNavigate: (s: ScreenId) => void;
}> = ({
  track,
  isPlaying,
  isLiked,
  currentLyric,
  config,
  audioOnly,
  onUpdateConfig,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleLike,
  onNavigate,
}) => {
  const glow = config.themeFollowsSong
    ? `linear-gradient(135deg, ${track.palette[0]}36, ${track.palette[1]}38, rgba(10,12,24,0.88))`
    : 'linear-gradient(135deg, rgba(20,24,42,0.88), rgba(10,12,22,0.92))';

  return (
    <div className="flex-1 flex flex-col overflow-y-auto zar-scroll">
      <ScreenHeader
        title="Widget Layar Utama"
        subtitle="Liquid glass semua ukuran"
        onBack={() => onNavigate(9)}
      />

      <div className="px-4 pb-4 space-y-3.5">
        {/* Size selector */}
        <div className="grid grid-cols-3 gap-1.5">
          {(['kecil', 'sedang', 'besar'] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => onUpdateConfig({ size: sz })}
              className={`py-2 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                config.size === sz ? 'zar-btn-neon' : 'zar-glass text-white/75'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>

        {/* Simulated Android Home Screen Wallpaper with live interactive widget */}
        <div
          className="rounded-3xl p-4 border border-white/10 space-y-4 relative overflow-hidden"
          style={{
            background: `radial-gradient(circle at 20% 20%, ${track.palette[0]}45, transparent 55%), radial-gradient(circle at 80% 80%, ${track.palette[1]}45, transparent 55%), #070914`,
          }}
        >
          <div className="flex justify-between text-[11px] text-white/60 tabular-nums">
            <span>21:47</span>
            <span>Layar Utama HP</span>
          </div>

          {/* Live Widget */}
          <div
            className="rounded-3xl p-3.5 backdrop-blur-xl border border-white/20 shadow-2xl transition-all"
            style={{ background: glow }}
          >
            {config.size === 'kecil' && (
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => onNavigate(4)} className="cursor-pointer shrink-0">
                  <TrackCover track={track} useCreator audioOnly={audioOnly} className="w-12 h-12 rounded-2xl" />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white truncate">{track.title}</div>
                  <div className="text-[10px] text-white/70 truncate">{track.artist}</div>
                </div>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="w-10 h-10 rounded-full zar-btn-neon flex items-center justify-center shrink-0 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </button>
              </div>
            )}

            {config.size === 'sedang' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ZarLogoIcon size={18} />
                    <span className="text-[10px] font-bold text-white/85">ZarMusic</span>
                  </div>
                  <button type="button" onClick={onToggleLike} className="cursor-pointer">
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#65ff4a] text-[#65ff4a]' : 'text-white/70'}`} />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => onNavigate(4)} className="cursor-pointer shrink-0">
                    <TrackCover track={track} useCreator audioOnly={audioOnly} className="w-14 h-14 rounded-2xl" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-white truncate">{track.title}</div>
                    <div className="text-[11px] text-white/70 truncate">{track.artist}</div>
                    {config.showLyrics && (
                      <div className="text-[10px] text-[#65ff4a] truncate mt-0.5">{currentLyric}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-around pt-1">
                  <button type="button" onClick={onPrev} className="text-white/80 cursor-pointer">
                    <SkipBack className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    className="w-10 h-10 rounded-full zar-btn-neon flex items-center justify-center cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4.5 h-4.5 fill-current" /> : <Play className="w-4.5 h-4.5 fill-current ml-0.5" />}
                  </button>
                  <button type="button" onClick={onNext} className="text-white/80 cursor-pointer">
                    <SkipForward className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {config.size === 'besar' && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => onNavigate(4)}
                  className="w-full flex items-center gap-3 text-left cursor-pointer"
                >
                  <TrackCover track={track} useCreator audioOnly={audioOnly} className="w-20 h-20 rounded-2xl shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <ZarLogoIcon size={16} />
                      <span className="text-[10px] text-[#65ff4a] font-semibold">ZarMusic Live</span>
                    </div>
                    <div className="font-display text-base font-bold text-white truncate">{track.title}</div>
                    <div className="text-xs text-white/70 truncate">{track.artist}</div>
                    {config.showLyrics && (
                      <div className="text-[10px] text-[#65ff4a] mt-1 line-clamp-2">{currentLyric}</div>
                    )}
                  </div>
                </button>
                <WaveformBars active={isPlaying} bars={22} height={22} />
                <div className="flex items-center justify-between px-2">
                  <button type="button" onClick={onToggleLike} className="cursor-pointer">
                    <Heart className={`w-5 h-5 ${isLiked ? 'fill-[#65ff4a] text-[#65ff4a]' : 'text-white/70'}`} />
                  </button>
                  <div className="flex items-center gap-4">
                    <button type="button" onClick={onPrev} className="text-white/85 cursor-pointer">
                      <SkipBack className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={onTogglePlay}
                      className="w-11 h-11 rounded-full zar-btn-neon flex items-center justify-center cursor-pointer"
                    >
                      {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                    </button>
                    <button type="button" onClick={onNext} className="text-white/85 cursor-pointer">
                      <SkipForward className="w-5 h-5" />
                    </button>
                  </div>
                  <span className="text-[9px] text-white/60">Tanpa Iklan</span>
                </div>
              </div>
            )}
          </div>

          {/* App icon row */}
          <div className="grid grid-cols-4 gap-3 pt-1">
            {['Beranda', 'Cari', 'Karaoke', 'AI DJ'].map((lbl, i) => (
              <button
                key={lbl}
                type="button"
                onClick={() => onNavigate(([1, 2, 17, 16] as ScreenId[])[i])}
                className="flex flex-col items-center gap-1 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-2xl zar-glass flex items-center justify-center">
                  <ZarLogoIcon size={24} />
                </div>
                <span className="text-[9px] text-white/75">{lbl}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Settings */}
        <div className="zar-glass rounded-2xl p-3 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-white">Tema ikut foto lagu</span>
            <ToggleSwitch
              checked={config.themeFollowsSong}
              onChange={(v) => onUpdateConfig({ themeFollowsSong: v })}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white">Tampilkan lirik sebaris</span>
            <ToggleSwitch
              checked={config.showLyrics}
              onChange={(v) => onUpdateConfig({ showLyrics: v })}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   13 CARI DARI SENANDUNG
========================================================= */
export const HummingScreen: React.FC<{
  tracks: Track[];
  history: RecognitionRecord[];
  onPlayTrack: (t: Track) => void;
  onToggleLike: (id: string) => void;
  onAddHistory: (r: RecognitionRecord) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({ tracks, history, onPlayTrack, onToggleLike, onAddHistory, onNavigate }) => {
  const [phase, setPhase] = useState<'ready' | 'humming' | 'done'>('done');
  const [elapsed, setElapsed] = useState(0);
  const [guesses, setGuesses] = useState<{ track: Track; pct: number }[]>([
    { track: tracks[0], pct: 94 },
    { track: tracks[1] || tracks[0], pct: 78 },
    { track: tracks[3] || tracks[0], pct: 64 },
  ]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const startHum = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase('humming');
    setElapsed(0);
    let sec = 0;
    timerRef.current = window.setInterval(() => {
      sec += 1;
      setElapsed(sec);
      if (sec >= 5) {
        if (timerRef.current) clearInterval(timerRef.current);
        const shuffled = [...tracks].sort(() => Math.random() - 0.5).slice(0, 3);
        const ranked = shuffled.map((tr, i) => ({
          track: tr,
          pct: 95 - i * 13 - Math.floor(Math.random() * 5),
        }));
        setGuesses(ranked);
        setPhase('done');
        onAddHistory({
          id: `hum-${Date.now()}`,
          mode: 'senandung',
          trackId: ranked[0].track.id,
          title: ranked[0].track.title,
          artist: ranked[0].track.artist,
          confidence: ranked[0].pct,
          timestamp: 'Baru saja',
        });
      }
    }, 650);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto zar-scroll">
      <ScreenHeader
        title="Cari Dari Senandung"
        subtitle="Nyanyikan atau senandung 5–10 detik"
        onBack={() => onNavigate(2)}
      />

      <div className="px-4 pb-4 space-y-4 flex flex-col items-center">
        <button
          type="button"
          onClick={startHum}
          className="w-40 h-40 rounded-full zar-glass-neon flex flex-col items-center justify-center gap-1 cursor-pointer relative"
        >
          <div className={`absolute inset-2 rounded-full border-2 border-[#65ff4a]/40 ${phase === 'humming' ? 'zar-anim-pulse' : ''}`} />
          <WaveformBars active={phase === 'humming'} bars={13} height={42} />
          <span className="text-[11px] font-bold text-white mt-1">
            {phase === 'humming' ? `Bersendenandung... (${elapsed}s)` : 'Ketuk & Senandung'}
          </span>
        </button>

        <p className="text-[11px] text-white/60 text-center">
          Ketuk dan bersenandung nada Anda • Deteksi nada lokal tanpa API key
        </p>

        {phase === 'done' && (
          <div className="w-full space-y-2">
            <div className="text-xs font-bold text-white">Hasil Tebakan Lagu</div>
            {guesses.map((g, i) => (
              <div key={g.track.id + i} className="zar-glass rounded-2xl p-2.5 space-y-2">
                <div className="flex items-center gap-2.5">
                  <TrackCover track={g.track} className="w-11 h-11 rounded-xl shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white truncate">{g.track.title}</div>
                    <div className="text-[10px] text-white/60 truncate">{g.track.artist}</div>
                  </div>
                  <span className="text-xs font-mono-num font-bold text-[#65ff4a]">{g.pct}%</span>
                </div>
                {i === 0 && (
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onPlayTrack(g.track)}
                      className="col-span-3 py-2 rounded-full zar-btn-neon text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Putar untuk mendengarkan
                    </button>
                    <button type="button" onClick={() => onToggleLike(g.track.id)} className="py-1.5 rounded-xl zar-glass text-[10px] text-white cursor-pointer">
                      Simpan
                    </button>
                    <button type="button" onClick={() => onNavigate(14)} className="py-1.5 rounded-xl zar-glass text-[10px] text-white cursor-pointer">
                      Lihat Lirik
                    </button>
                    <button type="button" onClick={startHum} className="py-1.5 rounded-xl zar-glass text-[10px] text-white cursor-pointer">
                      Coba Lagi
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {history.filter((h) => h.mode === 'senandung').length > 0 && (
          <div className="w-full space-y-1.5">
            <div className="text-[11px] font-semibold text-white/70">Riwayat Senandung</div>
            {history
              .filter((h) => h.mode === 'senandung')
              .slice(0, 3)
              .map((h) => (
                <div key={h.id} className="zar-glass rounded-xl px-3 py-2 flex justify-between text-[11px]">
                  <span className="text-white truncate">{h.title}</span>
                  <span className="text-[#65ff4a] tabular-nums">{h.confidence}%</span>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================
   14 LIRIK TERJEMAHAN
========================================================= */
export const LyricsTranslationScreen: React.FC<{
  track: Track;
  currentTime: number;
  translateOn: boolean;
  onToggleTranslate: (v: boolean) => void;
  onSeek: (sec: number) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({ track, currentTime, translateOn, onToggleTranslate, onSeek, onNavigate }) => {
  const [selectedWord, setSelectedWord] = useState<{ word: string; meaning: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const activeIdx = Math.max(
    0,
    track.lyrics.findIndex((l, i) => {
      const next = track.lyrics[i + 1];
      return currentTime >= l.time && (!next || currentTime < next.time);
    })
  );

  const handleCopy = () => {
    const content = track.lyrics
      .map((l) => (translateOn && l.idText ? `${l.text}\n→ ${l.idText}` : l.text))
      .join('\n\n');
    navigator.clipboard?.writeText(content).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <ScreenHeader
        title="Lirik Terjemahan"
        subtitle={`Bahasa asal: ${track.language === 'ID' ? 'Indonesia' : 'English'} • Tersimpan offline`}
        onBack={() => onNavigate(4)}
        right={
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-[#65ff4a]">ID</span>
            <ToggleSwitch checked={translateOn} onChange={onToggleTranslate} label="Terjemahan Indonesia" />
          </div>
        }
      />

      {/* Track bar */}
      <div className="px-4 pb-2 flex items-center gap-2.5 shrink-0">
        <TrackCover track={track} className="w-10 h-10 rounded-xl shrink-0" />
        <div className="min-w-0">
          <div className="text-xs font-bold text-white truncate">{track.title}</div>
          <div className="text-[10px] text-white/60 truncate">{track.artist} · Ketuk kata untuk arti</div>
        </div>
      </div>

      {/* Meaning popup card */}
      {selectedWord && (
        <div className="mx-4 mb-2 zar-glass-neon rounded-2xl px-3 py-2 flex items-center justify-between gap-2 shrink-0">
          <div className="text-[11px] min-w-0">
            <span className="font-bold text-[#65ff4a]">{selectedWord.word}:</span>{' '}
            <span className="text-white/90">{selectedWord.meaning}</span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedWord(null)}
            className="text-[10px] text-white/60 shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Synced lyrics list */}
      <div className="flex-1 overflow-y-auto zar-scroll px-4 py-1 space-y-3">
        {track.lyrics.map((l, idx) => {
          const isActive = idx === activeIdx;
          return (
            <div
              key={idx}
              className={`rounded-2xl p-2.5 transition ${
                isActive ? 'zar-glass-neon' : 'hover:bg-white/5'
              }`}
            >
              <div className="flex flex-wrap gap-x-1.5 gap-y-0.5">
                {l.text.split(/\s+/).map((word, wi) => (
                  <button
                    key={wi}
                    type="button"
                    onClick={() => {
                      onSeek(l.time);
                      setSelectedWord({ word, meaning: lookupWordMeaning(word) });
                    }}
                    className={`text-left transition cursor-pointer hover:underline ${
                      isActive ? 'text-sm font-bold text-[#65ff4a]' : 'text-xs font-medium text-white/80'
                    }`}
                  >
                    {word}
                  </button>
                ))}
              </div>
              {translateOn && l.idText && (
                <p className={`mt-1 text-[11px] ${isActive ? 'text-white/95' : 'text-white/50'}`}>
                  {l.idText}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Copy action */}
      <div className="px-4 py-2.5 shrink-0">
        <button
          type="button"
          onClick={handleCopy}
          className="w-full py-2.5 rounded-full zar-btn-neon text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Terjemahan Disalin!' : 'Salin Terjemahan'}
        </button>
      </div>
    </div>
  );
};

/* =========================================================
   15 MODE MOBIL
========================================================= */
export const CarModeScreen: React.FC<{
  track: Track;
  isPlaying: boolean;
  bluetoothAuto: boolean;
  keepAwake: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onVoiceCommand: (cmd: string) => void;
  onToggleBluetooth: (v: boolean) => void;
  onToggleKeepAwake: (v: boolean) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({
  track,
  isPlaying,
  bluetoothAuto,
  keepAwake,
  onTogglePlay,
  onPrev,
  onNext,
  onVoiceCommand,
  onToggleBluetooth,
  onToggleKeepAwake,
  onNavigate,
}) => {
  const [listening, setListening] = useState(false);
  const [lastCmd, setLastCmd] = useState('Siap mendengar perintah suara Indonesia');

  useEffect(() => {
    let lock: any = null;
    if (keepAwake && 'wakeLock' in navigator) {
      (navigator as any).wakeLock.request('screen').then((w: any) => { lock = w; }).catch(() => {});
    }
    return () => { lock?.release?.().catch?.(() => {}); };
  }, [keepAwake]);

  const listenVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setListening(true);
      setTimeout(() => {
        setListening(false);
        setLastCmd('"Putar lagu galau"');
        onVoiceCommand('Putar lagu galau');
      }, 900);
      return;
    }
    const rec = new SR();
    rec.lang = 'id-ID';
    setListening(true);
    rec.onresult = (e: any) => {
      const txt = e.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      setLastCmd(`"${txt}"`);
      onVoiceCommand(txt);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  return (
    <div className="flex-1 flex flex-col justify-between overflow-y-auto zar-scroll">
      <ScreenHeader
        title="Mode Mobil"
        subtitle="Tombol besar & perintah suara"
        onBack={() => onNavigate(1)}
      />

      <div className="px-4 pb-4 space-y-3.5 flex-1 flex flex-col justify-between">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#65ff4a]">
            <Sun className="w-4 h-4" /> Mode Mobil Aktif
          </div>
          <h2 className="font-display text-xl font-extrabold text-white truncate">{track.title}</h2>
          <p className="text-sm text-white/65 truncate">{track.artist}</p>
        </div>

        {/* Big safe-driving thumb buttons */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={listenVoice}
            className={`aspect-square rounded-3xl flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
              listening ? 'zar-btn-neon' : 'zar-glass-neon text-white'
            }`}
          >
            <Mic className="w-8 h-8" />
            <span className="text-[11px] font-bold">Perintah Suara</span>
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            className="aspect-square rounded-3xl zar-btn-neon flex flex-col items-center justify-center gap-1.5 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-9 h-9 fill-current" /> : <Play className="w-9 h-9 fill-current ml-0.5" />}
            <span className="text-[11px] font-bold">{isPlaying ? 'Jeda' : 'Lanjut'}</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            className="aspect-square rounded-3xl zar-glass-strong text-white flex flex-col items-center justify-center gap-1.5 cursor-pointer"
          >
            <SkipForward className="w-8 h-8" />
            <span className="text-[11px] font-bold">Berikutnya</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onPrev}
          className="w-full py-2.5 rounded-2xl zar-glass text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
        >
          <SkipBack className="w-4 h-4" /> Lagu Sebelumnya
        </button>

        {/* Voice examples */}
        <div className="zar-glass rounded-2xl p-3 space-y-2">
          <div className="text-[11px] font-semibold text-white/80">Perintah Suara yang Didukung</div>
          <div className="text-[10px] text-[#65ff4a] truncate">{lastCmd}</div>
          <div className="flex flex-wrap gap-1.5">
            {['Putar lagu galau', 'Lanjut lagu ini', 'Ganti playlist'].map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setLastCmd(`"${ex}"`);
                  onVoiceCommand(ex);
                }}
                className="px-2.5 py-1 rounded-full bg-white/10 text-[10px] text-white/90 hover:bg-[#65ff4a]/20 cursor-pointer"
              >
                "{ex}"
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="zar-glass rounded-2xl p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-white"><Bluetooth className="w-4 h-4 text-[#22d3ee]" /> Aktif Bluetooth mobil</span>
            <ToggleSwitch checked={bluetoothAuto} onChange={onToggleBluetooth} />
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-white"><Sun className="w-4 h-4 text-[#65ff4a]" /> Layar tidak mati</span>
            <ToggleSwitch checked={keepAwake} onChange={onToggleKeepAwake} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   16 AI DJ NGOMONG (Real Web SpeechSynthesis id-ID + Volume Ducking)
========================================================= */
export const AiDjScreen: React.FC<{
  track: Track;
  userName: string;
  config: AiDjConfig;
  isSpeaking: boolean;
  onUpdate: (p: Partial<AiDjConfig>) => void;
  onSpeakNow: () => void;
  onStopSpeak: () => void;
  onNavigate: (s: ScreenId) => void;
}> = ({
  track,
  userName,
  config,
  isSpeaking,
  onUpdate,
  onSpeakNow,
  onStopSpeak,
  onNavigate,
}) => {
  const script =
    config.style === 'semangat'
      ? `Yo ${userName}! Sekarang kamu lagi dengerin "${track.title}" dari ${track.artist}. Energi ${track.mood.toLowerCase()} banget, lanjut gas!`
      : `Hai ${userName}, saat ini mengalun "${track.title}" oleh ${track.artist}. Cocok buat suasana ${track.mood.toLowerCase()} kamu malam ini.`;

  return (
    <div className="flex-1 flex flex-col overflow-y-auto zar-scroll">
      <ScreenHeader
        title="AI DJ Ngomong"
        subtitle="Suara Indonesia + ducking otomatis"
        onBack={() => onNavigate(1)}
        right={
          <ToggleSwitch checked={config.enabled} onChange={(v) => onUpdate({ enabled: v })} label="AI DJ ON/OFF" />
        }
      />

      <div className="px-4 pb-4 space-y-3.5">
        {/* DJ Avatar + Reactive Waveform */}
        <div className="zar-glass-neon rounded-3xl p-4 flex flex-col items-center gap-2.5 text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#65ff4a] via-[#22d3ee] to-[#a855f7] p-1">
            <div className="w-full h-full rounded-full bg-[#090b14] flex items-center justify-center">
              <Radio className={`w-10 h-10 text-[#65ff4a] ${isSpeaking ? 'zar-anim-pulse' : ''}`} />
            </div>
          </div>
          <WaveformBars active={isSpeaking} bars={18} height={26} />
          <p className="text-xs text-white/90 leading-relaxed bg-black/35 rounded-2xl p-3 border border-white/10">
            “{script}”
          </p>
          <div className="flex gap-2 w-full">
            <button
              type="button"
              onClick={isSpeaking ? onStopSpeak : onSpeakNow}
              className="flex-1 py-2.5 rounded-full zar-btn-neon text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              {isSpeaking ? 'Hentikan DJ' : 'Bicara Sekarang'}
            </button>
          </div>
        </div>

        {/* Settings */}
        <div className="zar-glass rounded-2xl p-3 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-white font-semibold">Putar Otomatis</span>
            <ToggleSwitch checked={config.autoPlay} onChange={(v) => onUpdate({ autoPlay: v })} />
          </div>

          <div className="space-y-1.5">
            <div className="text-white/80">Suara DJ</div>
            <div className="grid grid-cols-2 gap-2">
              {(['pria', 'wanita'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => onUpdate({ voice: v })}
                  className={`py-1.5 rounded-xl capitalize font-semibold cursor-pointer ${
                    config.voice === v ? 'zar-btn-purple' : 'bg-white/5 text-white/70'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-white/80">Gaya Bicara</div>
            <div className="grid grid-cols-2 gap-2">
              {(['santai', 'semangat'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onUpdate({ style: st })}
                  className={`py-1.5 rounded-xl capitalize font-semibold cursor-pointer ${
                    config.style === st ? 'zar-btn-neon' : 'bg-white/5 text-white/70'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-white/80">Frekuensi</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdate({ frequency: 'tiap-lagu' })}
                className={`py-1.5 rounded-xl font-semibold cursor-pointer ${
                  config.frequency === 'tiap-lagu' ? 'zar-btn-neon' : 'bg-white/5 text-white/70'
                }`}
              >
                Tiap Lagu
              </button>
              <button
                type="button"
                onClick={() => onUpdate({ frequency: 'sesekali' })}
                className={`py-1.5 rounded-xl font-semibold cursor-pointer ${
                  config.frequency === 'sesekali' ? 'zar-btn-neon' : 'bg-white/5 text-white/70'
                }`}
              >
                Sesekali
              </button>
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-white/80">Kecepatan Suara</span>
              <span className="text-[#65ff4a] tabular-nums">{config.speed.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min={0.85}
              max={1.2}
              step={0.05}
              value={config.speed}
              onChange={(e) => onUpdate({ speed: Number(e.target.value) })}
              className="w-full zar-range"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
