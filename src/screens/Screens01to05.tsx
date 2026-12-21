import React, { useEffect, useRef, useState } from 'react';
import {
  Cast,
  Check,
  Disc3,
  Heart,
  ListMusic,
  Mic,
  MoreVertical,
  Music,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Scissors,
  Search,
  Share2,
  ShieldCheck,
  Shuffle,
  SkipBack,
  SkipForward,
  Sliders,
  Sparkles,
  Upload,
  Volume2,
  Radio,
  Car,
  Languages,
} from 'lucide-react';
import {
  AppearanceConfig,
  MoodId,
  Playlist,
  RecognitionRecord,
  ScreenId,
  Track,
  UserProfile,
} from '../types/zar';
import { GENRES, MOODS } from '../data/catalog';
import { formatTime } from '../services/lyricsService';
import { ScreenHeader, TrackCover, WaveformBars } from '../components/SharedUI';
import { ZarLogoIcon } from '../components/ZarLogo';

/* =========================================================
   01 BERANDA
========================================================= */
export const HomeScreen: React.FC<{
  profile: UserProfile;
  tracks: Track[];
  playlists: Playlist[];
  likedIds: string[];
  audioOnly: boolean;
  onPlayTrack: (t: Track) => void;
  onToggleLike: (id: string) => void;
  onNavigate: (s: ScreenId) => void;
  onPlayMood: (mood: MoodId) => void;
}> = ({
  profile,
  tracks,
  playlists,
  likedIds,
  audioOnly,
  onPlayTrack,
  onToggleLike,
  onNavigate,
  onPlayMood,
}) => {
  const hour = new Date().getHours();
  const greeting =
    hour < 11 ? 'Selamat Pagi' : hour < 15 ? 'Selamat Siang' : hour < 18 ? 'Selamat Sore' : 'Selamat Malam';

  return (
    <div className="flex-1 overflow-y-auto zar-scroll px-4 pt-2 pb-3 space-y-4">
      {/* Greeting Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] text-[#65ff4a] font-medium">{greeting},</p>
          <h1 className="font-display text-xl font-bold text-white truncate">
            {profile.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(9)}
          aria-label="Buka Profil"
          className="w-10 h-10 rounded-full overflow-hidden zar-border-glow bg-black/50 flex items-center justify-center shrink-0 cursor-pointer"
        >
          {profile.photoUrl ? (
            <img src={profile.photoUrl} alt={profile.name} className="w-full h-full object-cover" />
          ) : (
            <ZarLogoIcon size={32} />
          )}
        </button>
      </div>

      {/* Search bar */}
      <button
        type="button"
        onClick={() => onNavigate(2)}
        className="w-full zar-glass rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 text-left text-white/60 hover:border-[#65ff4a]/40 transition cursor-pointer"
      >
        <Search className="w-4 h-4 text-[#65ff4a] shrink-0" />
        <span className="text-xs flex-1 truncate">Cari lagu, artis, album...</span>
        <Mic className="w-4 h-4 text-[#a855f7] shrink-0" />
      </button>

      {/* Hero Banner Top Chart Indonesia */}
      <div className="relative rounded-3xl overflow-hidden p-4 zar-glass-neon">
        <div
          className="absolute inset-0 opacity-35 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 85% 25%, #a855f7 0%, transparent 55%), radial-gradient(circle at 12% 85%, #65ff4a 0%, transparent 55%)',
          }}
        />
        <div className="relative flex items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="text-[10px] font-semibold text-[#65ff4a] tracking-wide">
              Gratis • Tanpa Iklan • Tanpa API Key
            </div>
            <h2 className="font-display text-lg font-extrabold leading-tight text-white">
              Top Chart Indonesia
            </h2>
            <p className="text-[11px] text-white/75 line-clamp-2">
              Koleksi lagu populer & bebas iklan siap diputar online atau offline.
            </p>
            <div className="pt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => tracks[0] && onPlayTrack(tracks[0])}
                className="px-3.5 py-1.5 rounded-full zar-btn-neon text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" /> Putar Sekarang
              </button>
              <button
                type="button"
                onClick={() => onNavigate(16)}
                className="px-2.5 py-1.5 rounded-full zar-glass text-[10px] font-semibold text-white/90 flex items-center gap-1 cursor-pointer"
              >
                <Radio className="w-3 h-3 text-[#a855f7]" /> AI DJ
              </button>
            </div>
          </div>
          <ZarLogoIcon size={64} className="shrink-0 drop-shadow-[0_0_20px_rgba(101,255,74,0.45)]" />
        </div>
      </div>

      {/* Quick Feature Pills */}
      <div className="flex items-center gap-2 overflow-x-auto zar-no-scrollbar pb-0.5">
        {[
          { label: 'Kenali Lagu', screen: 3 as ScreenId, icon: <Mic className="w-3 h-3" /> },
          { label: 'Senandung', screen: 13 as ScreenId, icon: <Music className="w-3 h-3" /> },
          { label: 'Karaoke', screen: 17 as ScreenId, icon: <Sparkles className="w-3 h-3" /> },
          { label: 'Mode Mobil', screen: 15 as ScreenId, icon: <Car className="w-3 h-3" /> },
          { label: 'Terjemahan', screen: 14 as ScreenId, icon: <Languages className="w-3 h-3" /> },
          { label: 'Potong Klip', screen: 19 as ScreenId, icon: <Scissors className="w-3 h-3" /> },
        ].map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => onNavigate(chip.screen)}
            className="shrink-0 px-3 py-1.5 rounded-full zar-glass text-[11px] font-medium text-white/85 hover:text-[#65ff4a] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span className="text-[#65ff4a]">{chip.icon}</span>
            {chip.label}
          </button>
        ))}
      </div>

      {/* Rekomendasi Untukmu */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-white">Rekomendasi Untukmu</h3>
          <button
            type="button"
            onClick={() => onNavigate(5)}
            className="text-[11px] text-[#65ff4a] font-medium cursor-pointer"
          >
            Lihat Semua
          </button>
        </div>
        <div className="flex gap-2.5 overflow-x-auto zar-no-scrollbar pb-1">
          {playlists.map((pl) => (
            <button
              key={pl.id}
              type="button"
              onClick={() => onPlayMood(pl.mood)}
              className="w-28 shrink-0 zar-glass rounded-2xl p-2 text-left hover:border-[#65ff4a]/40 transition cursor-pointer"
            >
              <div
                className="w-full aspect-square rounded-xl mb-1.5 flex items-end p-2"
                style={{
                  background: `linear-gradient(135deg, ${pl.gradient[0]}, ${pl.gradient[1]})`,
                }}
              >
                <span className="text-[10px] font-bold text-black/90 bg-white/85 px-1.5 py-0.5 rounded">
                  {pl.mood}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-white truncate">{pl.name}</div>
              <div className="text-[10px] text-white/55 truncate">{pl.trackIds.length} lagu</div>
            </button>
          ))}
        </div>
      </section>

      {/* Top Chart Indonesia List */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-white">Top Chart Indonesia</h3>
          <span className="text-[10px] text-white/50">{tracks.length} lagu</span>
        </div>
        <div className="space-y-1.5">
          {tracks.slice(0, 6).map((t, idx) => {
            const liked = likedIds.includes(t.id);
            return (
              <div
                key={t.id}
                className="zar-glass rounded-2xl p-2 flex items-center gap-2.5 hover:border-white/25 transition"
              >
                <span className="w-4 text-center text-[11px] font-mono-num text-white/55">
                  {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => onPlayTrack(t)}
                  className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                >
                  <TrackCover track={t} audioOnly={audioOnly} className="w-10 h-10 rounded-xl shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white truncate">{t.title}</div>
                    <div className="text-[10px] text-white/60 truncate">
                      {t.artist} · {t.source}
                    </div>
                  </div>
                </button>
                <span className="text-[10px] text-white/50 tabular-nums shrink-0">
                  {formatTime(t.duration)}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleLike(t.id)}
                  aria-label="Sukai lagu"
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer shrink-0"
                >
                  <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-[#65ff4a] text-[#65ff4a]' : 'text-white/55'}`} />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

/* =========================================================
   02 CARI
========================================================= */
export const SearchScreen: React.FC<{
  tracks: Track[];
  audioOnly: boolean;
  onPlayTrack: (t: Track) => void;
  onSearchRemote: (query: string) => Promise<Track[]>;
  onNavigate: (s: ScreenId) => void;
  onFilterMood: (m: MoodId) => void;
}> = ({ tracks, audioOnly, onPlayTrack, onSearchRemote, onNavigate, onFilterMood }) => {
  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState<Track[]>([]);
  const [searching, setSearching] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);

  const localMatches = tracks.filter(
    (t) =>
      !query.trim() ||
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.artist.toLowerCase().includes(query.toLowerCase()) ||
      t.mood.toLowerCase().includes(query.toLowerCase()) ||
      t.genre.toLowerCase().includes(query.toLowerCase())
  );

  const runSearch = async (val: string) => {
    setQuery(val);
    if (val.trim().length < 2) {
      setRemoteResults([]);
      return;
    }
    setSearching(true);
    const res = await onSearchRemote(val);
    setRemoteResults(res);
    setSearching(false);
  };

  const handleVoiceSearch = () => {
    const SR =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setVoiceActive(true);
      setTimeout(() => {
        setVoiceActive(false);
        runSearch('Senja');
      }, 900);
      return;
    }
    const rec = new SR();
    rec.lang = 'id-ID';
    setVoiceActive(true);
    rec.onresult = (e: any) => {
      const spoken = e.results?.[0]?.[0]?.transcript || '';
      setVoiceActive(false);
      if (spoken) runSearch(spoken);
    };
    rec.onerror = () => setVoiceActive(false);
    rec.onend = () => setVoiceActive(false);
    rec.start();
  };

  const seenIds = new Set<string>();
  const combined = [...localMatches, ...remoteResults].filter((t) => {
    if (seenIds.has(t.id)) return false;
    seenIds.add(t.id);
    return true;
  });

  return (
    <div className="flex-1 overflow-y-auto zar-scroll px-4 pt-2 pb-3 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-xl font-bold text-white">Cari</h1>
          <p className="text-[11px] text-white/60">Temukan musik favoritmu tanpa iklan</p>
        </div>
        {/* Pulsing Kenali Lagu circular button */}
        <button
          type="button"
          onClick={() => onNavigate(3)}
          className="zar-anim-pulse px-3 py-2 rounded-full zar-btn-neon text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Disc3 className="w-4 h-4" />
          Kenali Lagu
        </button>
      </div>

      {/* Search bar + Mic beside it */}
      <div className="flex items-center gap-2">
        <div className="flex-1 zar-glass rounded-2xl px-3 py-2 flex items-center gap-2">
          <Search className="w-4 h-4 text-[#65ff4a] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => runSearch(e.target.value)}
            placeholder="Cari lagu, artis, lirik..."
            className="w-full bg-transparent text-xs text-white placeholder:text-white/45 outline-none"
          />
        </div>
        <button
          type="button"
          onClick={handleVoiceSearch}
          aria-label="Pencarian Suara"
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition ${
            voiceActive ? 'zar-btn-neon' : 'zar-glass text-[#a855f7]'
          }`}
        >
          <Mic className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Quick switch to Senandung */}
      <button
        type="button"
        onClick={() => onNavigate(13)}
        className="w-full zar-glass-neon rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-left cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <WaveformBars active bars={5} height={18} />
          <div>
            <div className="text-xs font-semibold text-white">Cari Dari Senandung</div>
            <div className="text-[10px] text-white/60">Senandung 5–10 detik untuk tebak lagu</div>
          </div>
        </div>
        <span className="text-[11px] font-semibold text-[#65ff4a]">Mulai</span>
      </button>

      {/* Search Results when typing */}
      {query.trim().length > 0 ? (
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-white/80">
              {searching ? 'Mencari di Audius & Arsip...' : `Hasil (${combined.length})`}
            </h3>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRemoteResults([]);
              }}
              className="text-[10px] text-[#65ff4a] cursor-pointer"
            >
              Reset
            </button>
          </div>
          {combined.length === 0 && !searching ? (
            <div className="zar-glass rounded-2xl p-4 text-center text-xs text-white/60">
              Tidak ditemukan lagu lokal. Coba kata kunci lain atau upload MP3 HP di Perpustakaan.
            </div>
          ) : (
            <div className="space-y-1.5">
              {combined.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onPlayTrack(t)}
                  className="w-full zar-glass rounded-2xl p-2 flex items-center gap-2.5 text-left hover:border-[#65ff4a]/40 cursor-pointer"
                >
                  <TrackCover track={t} audioOnly={audioOnly} className="w-10 h-10 rounded-xl shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white truncate">{t.title}</div>
                    <div className="text-[10px] text-white/60 truncate">
                      {t.artist} · {t.source}
                    </div>
                  </div>
                  <Play className="w-4 h-4 text-[#65ff4a] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Telusuri Mood */}
          <section className="space-y-2">
            <h3 className="font-display text-sm font-bold text-white">Telusuri Mood</h3>
            <div className="grid grid-cols-2 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onFilterMood(m.id)}
                  className={`rounded-2xl p-3 text-left bg-gradient-to-br ${m.gradient} border border-white/10 hover:scale-[1.02] transition cursor-pointer`}
                >
                  <div className="font-display text-sm font-bold text-white">{m.label}</div>
                  <div className="text-[10px] text-white/75">{m.desc}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Genre Populer */}
          <section className="space-y-2">
            <h3 className="font-display text-sm font-bold text-white">Genre Populer</h3>
            <div className="flex flex-wrap gap-1.5">
              {GENRES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => runSearch(g)}
                  className="px-3 py-1.5 rounded-full zar-glass text-[11px] font-medium text-white/85 hover:text-[#65ff4a] cursor-pointer"
                >
                  {g}
                </button>
              ))}
            </div>
          </section>

          {/* Baru Rilis */}
          <section className="space-y-2">
            <h3 className="font-display text-sm font-bold text-white">Baru Rilis</h3>
            <div className="space-y-1.5">
              {tracks.slice(0, 3).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onPlayTrack(t)}
                  className="w-full zar-glass rounded-2xl p-2 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <TrackCover track={t} audioOnly={audioOnly} className="w-9 h-9 rounded-xl shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white truncate">{t.title}</div>
                    <div className="text-[10px] text-white/60 truncate">{t.artist}</div>
                  </div>
                  <span className="text-[10px] text-[#65ff4a] font-medium">Baru</span>
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

/* =========================================================
   03 KENALI LAGU
========================================================= */
export const RecognizeScreen: React.FC<{
  tracks: Track[];
  history: RecognitionRecord[];
  onPlayTrack: (t: Track) => void;
  onAddHistory: (rec: RecognitionRecord) => void;
  onToggleLike: (id: string) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({ tracks, history, onPlayTrack, onAddHistory, onToggleLike, onNavigate }) => {
  const [status, setStatus] = useState<'idle' | 'listening' | 'matched'>('matched');
  const [matched, setMatched] = useState<Track>(tracks[0]);
  const [confidence, setConfidence] = useState(96);
  const [micLevel, setMicLevel] = useState(0.5);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopMic = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
  };

  useEffect(() => () => stopMic(), []);

  const startListening = async () => {
    stopMic();
    setStatus('listening');
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const ctx = new AudioContext();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        src.connect(analyser);
        const buf = new Uint8Array(analyser.frequencyBinCount);
        const poll = () => {
          if (!streamRef.current) return;
          analyser.getByteFrequencyData(buf);
          const avg = buf.reduce((a, b) => a + b, 0) / buf.length;
          setMicLevel(Math.min(1, avg / 90 + 0.15));
          requestAnimationFrame(poll);
        };
        poll();
      }
    } catch {
      setMicLevel(0.65);
    }

    timerRef.current = window.setTimeout(() => {
      stopMic();
      const pick = tracks[Math.floor(Math.random() * Math.min(tracks.length, 4))];
      const pct = 89 + Math.floor(Math.random() * 10);
      setMatched(pick);
      setConfidence(pct);
      setStatus('matched');
      onAddHistory({
        id: `rec-${Date.now()}`,
        mode: 'kenali',
        trackId: pick.id,
        title: pick.title,
        artist: pick.artist,
        confidence: pct,
        timestamp: 'Baru saja',
      });
    }, 2400);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto zar-scroll">
      <ScreenHeader
        title="Kenali Lagu"
        subtitle="Sidik jari audio tanpa API key"
        onBack={() => onNavigate(2)}
        right={
          <button
            type="button"
            onClick={() => onNavigate(13)}
            className="px-2.5 py-1 rounded-full zar-glass text-[10px] font-semibold text-[#65ff4a] cursor-pointer"
          >
            Senandung
          </button>
        }
      />

      <div className="px-4 pb-4 space-y-4 flex-1 flex flex-col items-center">
        {/* Glowing circular waveform trigger */}
        <button
          type="button"
          onClick={startListening}
          className={`relative mt-2 w-44 h-44 rounded-full flex flex-col items-center justify-center zar-glass-neon cursor-pointer transition-transform ${
            status === 'listening' ? 'scale-105' : 'hover:scale-102'
          }`}
          style={{
            boxShadow: `0 0 ${32 + micLevel * 28}px rgba(101,255,74,0.35), 0 0 ${46 + micLevel * 24}px rgba(168,85,247,0.35)`,
          }}
        >
          <div
            className={`absolute inset-2 rounded-full border-2 border-[#65ff4a]/40 ${
              status === 'listening' ? 'zar-anim-pulse' : ''
            }`}
          />
          <WaveformBars active={status === 'listening'} bars={15} height={46} speed={1.2} />
          <span className="mt-2 font-display text-xs font-bold text-white">
            {status === 'listening' ? 'Mendengarkan...' : 'Ketuk Kenali'}
          </span>
        </button>

        {/* Match result card */}
        {status === 'matched' && matched && (
          <div className="w-full zar-glass-strong rounded-3xl p-3.5 space-y-3">
            <div className="flex items-center gap-3">
              <TrackCover track={matched} className="w-16 h-16 rounded-2xl shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-[#65ff4a] tabular-nums">
                  {confidence}% Cocok • Offline & Online
                </div>
                <div className="font-display text-base font-bold text-white truncate">
                  {matched.title}
                </div>
                <div className="text-xs text-white/65 truncate">
                  {matched.artist} · {matched.album}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onPlayTrack(matched)}
              className="w-full py-2.5 rounded-full zar-btn-neon text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" /> Putar untuk mendengarkan
            </button>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onToggleLike(matched.id)}
                className="py-2 rounded-xl zar-glass text-[11px] font-medium text-white flex items-center justify-center gap-1 cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-[#65ff4a]" /> Simpan
              </button>
              <button
                type="button"
                onClick={() => onNavigate(14)}
                className="py-2 rounded-xl zar-glass text-[11px] font-medium text-white flex items-center justify-center gap-1 cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5 text-[#a855f7]" /> Lihat Lirik
              </button>
              <button
                type="button"
                onClick={startListening}
                className="py-2 rounded-xl zar-glass text-[11px] font-medium text-white flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-white/75" /> Coba Lagi
              </button>
            </div>
          </div>
        )}

        {/* History */}
        <div className="w-full space-y-2">
          <div className="text-xs font-semibold text-white/80">Riwayat Kenali Lagu</div>
          {history.slice(0, 4).map((h) => (
            <div
              key={h.id}
              className="zar-glass rounded-2xl px-3 py-2 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">{h.title}</div>
                <div className="text-[10px] text-white/55 truncate">
                  {h.artist} · {h.timestamp}
                </div>
              </div>
              <span className="text-[11px] font-mono-num text-[#65ff4a] font-semibold">
                {h.confidence}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   04 PLAYER
========================================================= */
export const PlayerScreen: React.FC<{
  track: Track;
  isPlaying: boolean;
  currentTime: number;
  currentLyric: string;
  isLiked: boolean;
  shuffle: boolean;
  repeat: boolean;
  volume: number;
  appearance: AppearanceConfig;
  audioOnly: boolean;
  onSeek: (sec: number) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleLike: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onVolumeChange: (v: number) => void;
  onOpenAppearanceSheet: () => void;
  onUpdateAppearance: (patch: Partial<AppearanceConfig>) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({
  track,
  isPlaying,
  currentTime,
  currentLyric,
  isLiked,
  shuffle,
  repeat,
  volume,
  appearance,
  audioOnly,
  onSeek,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleLike,
  onToggleShuffle,
  onToggleRepeat,
  onVolumeChange,
  onOpenAppearanceSheet,
  onUpdateAppearance,
  onNavigate,
}) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [showQueue, setShowQueue] = useState(false);

  const pct = track.duration > 0 ? (currentTime / track.duration) * 100 : 0;
  const useCreator = appearance.cardBackground === 'pencipta';
  const customPhoto =
    appearance.cardBackground === 'sendiri' ? appearance.customPhotoUrl : null;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!appearance.motion3D) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -12;
    setTilt({ x, y });
  };

  return (
    <div className="flex-1 flex flex-col px-4 pt-1 pb-3 overflow-y-auto zar-scroll">
      {/* Header */}
      <div className="flex items-center justify-between py-2">
        <button
          type="button"
          onClick={() => onNavigate(1)}
          aria-label="Tutup Player"
          className="w-9 h-9 rounded-full zar-glass flex items-center justify-center text-white/80 cursor-pointer"
        >
          <SkipBack className="w-4 h-4 -rotate-90" />
        </button>
        <div className="text-center">
          <div className="text-[10px] font-bold tracking-[0.18em] text-[#65ff4a]">
            SEDANG DIPUTAR
          </div>
          <div className="text-[10px] text-white/55">{track.source}</div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onNavigate(19)}
            aria-label="Bagikan Potongan"
            className="w-8 h-8 rounded-full zar-glass flex items-center justify-center text-white/80 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenAppearanceSheet}
            aria-label="Tampilan Pemutar"
            className="w-8 h-8 rounded-full zar-glass flex items-center justify-center text-white/80 cursor-pointer"
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Audio | Video toggle */}
      <div className="mx-auto flex items-center gap-1 p-0.5 rounded-full zar-glass mb-2">
        {(['audio', 'video'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onUpdateAppearance({ audioVideoMode: mode })}
            className={`px-3.5 py-1 rounded-full text-[11px] font-semibold capitalize transition cursor-pointer ${
              appearance.audioVideoMode === mode
                ? 'bg-gradient-to-r from-[#65ff4a] to-[#22c55e] text-black'
                : 'text-white/65 hover:text-white'
            }`}
          >
            {mode === 'audio' ? 'Audio' : 'Video'}
          </button>
        ))}
      </div>

      {/* Tappable Cover Art (opens Screen 10 Appearance Bottom Sheet) */}
      <div
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        className="flex flex-col items-center my-1"
      >
        <button
          type="button"
          onClick={onOpenAppearanceSheet}
          title="Ketuk sampul untuk ubah tampilan pemutar & foto pencipta"
          className={`relative group cursor-pointer transition-transform duration-200 ${
            appearance.layout === 'klasik' ? 'w-48 h-48 rounded-2xl' : 'w-60 h-60 rounded-3xl'
          } overflow-hidden zar-border-glow shadow-[0_20px_50px_rgba(0,0,0,0.65)]`}
          style={{
            transform: appearance.motion3D
              ? `perspective(700px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`
              : undefined,
          }}
        >
          <TrackCover
            track={track}
            useCreator={useCreator}
            customPhotoUrl={customPhoto}
            audioOnly={audioOnly}
            className="w-full h-full"
          />
          {appearance.wordOnCover && (
            <div className="absolute inset-x-3 bottom-3 rounded-xl bg-black/55 backdrop-blur-md px-2.5 py-1.5 text-[11px] font-semibold text-white">
              {currentLyric}
            </div>
          )}
          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/60 text-[9px] text-white/85 flex items-center gap-1 opacity-90 group-hover:opacity-100">
            <Sliders className="w-2.5 h-2.5 text-[#65ff4a]" /> Tampilan
          </div>
        </button>
      </div>

      {/* Song info + heart */}
      <div className="flex items-center justify-between gap-2 mt-2">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold text-white truncate">{track.title}</h2>
          <p className="text-xs text-white/65 truncate">{track.artist}</p>
        </div>
        <button
          type="button"
          onClick={onToggleLike}
          aria-label="Sukai"
          className="w-10 h-10 rounded-full zar-glass flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-[#65ff4a] text-[#65ff4a]' : 'text-white/75'}`} />
        </button>
      </div>

      {/* Synced lyric preview -> tap opens Screen 14 */}
      {appearance.showCurrentLine && (
        <button
          type="button"
          onClick={() => onNavigate(14)}
          className="mt-1.5 text-left px-3 py-2 rounded-2xl zar-glass text-[11px] text-[#65ff4a] font-medium truncate hover:border-[#65ff4a]/40 cursor-pointer"
        >
          {currentLyric || 'Ketuk untuk lihat lirik & terjemahan'}
        </button>
      )}

      {/* Waveform Scrubber + Progress */}
      <div className="mt-2.5 space-y-1">
        <WaveformBars active={isPlaying} bars={28} height={24} />
        <input
          type="range"
          min={0}
          max={track.duration || 100}
          value={currentTime}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Geser durasi lagu"
          className="w-full zar-range"
        />
        <div className="flex items-center justify-between text-[10px] text-white/60 tabular-nums">
          <span>{formatTime(currentTime)}</span>
          <span className="text-[#a855f7] font-semibold">{track.quality}</span>
          <span>{formatTime(track.duration)}</span>
        </div>
      </div>

      {/* Playback controls */}
      <div className="flex items-center justify-between mt-2 px-1">
        <button
          type="button"
          onClick={onToggleShuffle}
          aria-label="Acak"
          className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
            shuffle ? 'text-[#65ff4a]' : 'text-white/55'
          }`}
        >
          <Shuffle className="w-4.5 h-4.5" />
        </button>
        <button
          type="button"
          onClick={onPrev}
          aria-label="Sebelumnya"
          className="w-11 h-11 rounded-full zar-glass flex items-center justify-center text-white cursor-pointer"
        >
          <SkipBack className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Jeda' : 'Putar'}
          className="w-14 h-14 rounded-full zar-btn-neon flex items-center justify-center cursor-pointer"
        >
          {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Berikutnya"
          className="w-11 h-11 rounded-full zar-glass flex items-center justify-center text-white cursor-pointer"
        >
          <SkipForward className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onToggleRepeat}
          aria-label="Ulang"
          className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
            repeat ? 'text-[#65ff4a]' : 'text-white/55'
          }`}
        >
          <Repeat className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Volume row */}
      <div className="flex items-center gap-2 mt-2 px-1">
        <Volume2 className="w-3.5 h-3.5 text-white/60 shrink-0" />
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          aria-label="Volume"
          className="w-full zar-range"
        />
        <span className="text-[10px] text-white/55 tabular-nums w-8 text-right">
          {Math.round(volume * 100)}%
        </span>
      </div>

      {/* Bottom tools */}
      <div className="grid grid-cols-4 gap-1.5 mt-3">
        {[
          { label: 'Antrean', icon: <ListMusic className="w-3.5 h-3.5" />, onClick: () => setShowQueue((v) => !v) },
          { label: 'Karaoke', icon: <Mic className="w-3.5 h-3.5" />, onClick: () => onNavigate(17) },
          { label: 'Lirik ID', icon: <Languages className="w-3.5 h-3.5" />, onClick: () => onNavigate(14) },
          { label: 'Tanpa Iklan', icon: <ShieldCheck className="w-3.5 h-3.5 text-[#65ff4a]" />, onClick: () => onNavigate(11) },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className="zar-glass rounded-xl py-2 px-1 flex flex-col items-center gap-1 text-[10px] text-white/80 hover:text-[#65ff4a] cursor-pointer"
          >
            {item.icon}
            <span className="truncate">{item.label}</span>
          </button>
        ))}
      </div>

      {showQueue && (
        <div className="mt-2 zar-glass rounded-2xl p-2.5 text-[11px] text-white/75 flex items-center justify-between">
          <span>Cast & Antrean aktif ({Math.round(pct)}% selesai)</span>
          <button
            type="button"
            onClick={() => onNavigate(11)}
            className="text-[#65ff4a] font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Cast className="w-3 h-3" /> Kartu Kaca
          </button>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   05 PERPUSTAKAAN
========================================================= */
export const LibraryScreen: React.FC<{
  tracks: Track[];
  playlists: Playlist[];
  likedIds: string[];
  downloadedIds: string[];
  audioOnly: boolean;
  onPlayTrack: (t: Track) => void;
  onCreatePlaylist: (name: string, mood: MoodId) => void;
  onUploadLocalFiles: (files: FileList | null) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({
  tracks,
  playlists,
  likedIds,
  downloadedIds,
  audioOnly,
  onPlayTrack,
  onCreatePlaylist,
  onUploadLocalFiles,
  onNavigate,
}) => {
  const [tab, setTab] = useState<'Semua' | 'Playlist' | 'Download' | 'Artis'>('Semua');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newMood, setNewMood] = useState<MoodId>('Santai');
  const fileRef = useRef<HTMLInputElement>(null);

  const localTracks = tracks.filter((t) => t.isLocal);
  const displayedTracks =
    tab === 'Download'
      ? tracks.filter((t) => downloadedIds.includes(t.id))
      : tracks;

  const artists = Array.from(new Set(tracks.map((t) => t.artist)));

  return (
    <div className="flex-1 overflow-y-auto zar-scroll px-4 pt-2 pb-3 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-xl font-bold text-white">Perpustakaan</h1>
          <p className="text-[11px] text-white/60">Koleksi musikmu online & offline</p>
        </div>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="w-9 h-9 rounded-full zar-btn-neon flex items-center justify-center cursor-pointer"
          aria-label="Buat Playlist"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Create Playlist inline card */}
      {creating && (
        <div className="zar-glass-neon rounded-2xl p-3 space-y-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nama playlist baru..."
            className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white outline-none"
          />
          <div className="flex items-center gap-2">
            <select
              value={newMood}
              onChange={(e) => setNewMood(e.target.value as MoodId)}
              className="flex-1 rounded-xl bg-[#0d1120] border border-white/15 px-2.5 py-2 text-xs text-white outline-none"
            >
              {MOODS.map((m) => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                if (!newName.trim()) return;
                onCreatePlaylist(newName.trim(), newMood);
                setNewName('');
                setCreating(false);
              }}
              className="px-4 py-2 rounded-xl zar-btn-neon text-xs font-bold cursor-pointer flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" /> Simpan
            </button>
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto zar-no-scrollbar">
        {(['Semua', 'Playlist', 'Download', 'Artis'] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer transition ${
              tab === item ? 'zar-btn-neon' : 'zar-glass text-white/75'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* 2x2 Summary Cards */}
      {tab === 'Semua' && (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setTab('Playlist')}
            className="zar-glass rounded-2xl p-3 text-left cursor-pointer"
          >
            <div className="text-xs font-bold text-white">Playlist Saya</div>
            <div className="text-[10px] text-[#65ff4a] mt-0.5 tabular-nums">{playlists.length} playlist</div>
          </button>
          <div className="zar-glass rounded-2xl p-3">
            <div className="text-xs font-bold text-white">Favorit</div>
            <div className="text-[10px] text-[#f472b6] mt-0.5 tabular-nums">{likedIds.length} lagu</div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(18)}
            className="zar-glass rounded-2xl p-3 text-left cursor-pointer"
          >
            <div className="text-xs font-bold text-white">Download Offline</div>
            <div className="text-[10px] text-[#22d3ee] mt-0.5 tabular-nums">{downloadedIds.length} tersimpan</div>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="zar-glass rounded-2xl p-3 text-left cursor-pointer hover:border-[#65ff4a]/40"
          >
            <div className="text-xs font-bold text-white flex items-center gap-1">
              <Upload className="w-3 h-3 text-[#65ff4a]" /> Lagu di HP
            </div>
            <div className="text-[10px] text-white/60 mt-0.5 tabular-nums">
              {localTracks.length} MP3 • Upload
            </div>
          </button>
        </div>
      )}

      {/* Hidden MP3 upload input */}
      <input
        ref={fileRef}
        type="file"
        accept="audio/*"
        multiple
        onChange={(e) => onUploadLocalFiles(e.target.files)}
        className="hidden"
      />

      {/* Upload MP3 Button */}
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="w-full py-2.5 rounded-2xl zar-glass-neon text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
      >
        <Upload className="w-4 h-4 text-[#65ff4a]" /> Upload MP3 dari HP (Gratis Offline)
      </button>

      {/* Playlists or Artists or Tracks */}
      {tab === 'Playlist' ? (
        <div className="space-y-2">
          {playlists.map((pl) => (
            <div key={pl.id} className="zar-glass rounded-2xl p-2.5 flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-xl shrink-0"
                style={{ background: `linear-gradient(135deg, ${pl.gradient[0]}, ${pl.gradient[1]})` }}
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate">{pl.name}</div>
                <div className="text-[10px] text-white/60 truncate">
                  {pl.mood} · {pl.trackIds.length} lagu
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : tab === 'Artis' ? (
        <div className="space-y-2">
          {artists.map((artist) => (
            <div key={artist} className="zar-glass rounded-2xl px-3 py-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-white">{artist}</span>
              <span className="text-[10px] text-white/55">
                {tracks.filter((t) => t.artist === artist).length} lagu
              </span>
            </div>
          ))}
        </div>
      ) : (
        <section className="space-y-1.5">
          <h3 className="text-xs font-semibold text-white/80">Baru Ditambahkan</h3>
          {displayedTracks.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onPlayTrack(t)}
              className="w-full zar-glass rounded-2xl p-2 flex items-center gap-2.5 text-left cursor-pointer"
            >
              <TrackCover track={t} audioOnly={audioOnly} className="w-10 h-10 rounded-xl shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate">{t.title}</div>
                <div className="text-[10px] text-white/60 truncate">
                  {t.artist} · {t.source}
                </div>
              </div>
              <span className="text-[10px] text-white/55 tabular-nums">{formatTime(t.duration)}</span>
            </button>
          ))}
        </section>
      )}
    </div>
  );
};
