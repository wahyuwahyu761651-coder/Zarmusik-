import React, { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  CalendarClock,
  Check,
  Download,
  Mic,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Share2,
  Trash2,
  Wifi,
} from 'lucide-react';
import {
  DownloadItem,
  KaraokeScore,
  MoodId,
  Playlist,
  SaverConfig,
  ScheduleItem,
  ScreenId,
  SmartDownloadConfig,
  Track,
} from '../types/zar';
import { MOODS } from '../data/catalog';
import { formatTime } from '../services/lyricsService';
import { ScreenHeader, ToggleSwitch, TrackCover } from '../components/SharedUI';

/* =========================================================
   17 KARAOKE DINILAI
========================================================= */
export const KaraokeScreen: React.FC<{
  track: Track;
  currentTime: number;
  scores: KaraokeScore[];
  karaokeVocalCut: boolean;
  onToggleVocalCut: (v: boolean) => void;
  onSaveScore: (score: KaraokeScore) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({
  track,
  currentTime,
  scores,
  karaokeVocalCut,
  onToggleVocalCut,
  onSaveScore,
  onNavigate,
}) => {
  const [singing, setSinging] = useState(false);
  const [total, setTotal] = useState(92);
  const [pitch, setPitch] = useState(94);
  const [rhythm, setRhythm] = useState(90);
  const [pronunciation, setPronunciation] = useState(93);
  const [saved, setSaved] = useState(false);

  const activeIdx = Math.max(
    0,
    track.lyrics.findIndex((l, i) => {
      const next = track.lyrics[i + 1];
      return currentTime >= l.time && (!next || currentTime < next.time);
    })
  );

  useEffect(() => {
    if (!singing) return;
    const iv = setInterval(() => {
      const p = 82 + Math.floor(Math.random() * 17);
      const r = 80 + Math.floor(Math.random() * 18);
      const pr = 84 + Math.floor(Math.random() * 15);
      setPitch(p);
      setRhythm(r);
      setPronunciation(pr);
      setTotal(Math.round((p + r + pr) / 3));
    }, 850);
    return () => clearInterval(iv);
  }, [singing]);

  const ratingLabel = total >= 90 ? 'Luar Biasa!' : total >= 80 ? 'Bagus Sekali' : 'Terus Berlatih';
  const ringPct = Math.min(100, Math.max(0, total));

  return (
    <div className="flex-1 flex flex-col overflow-y-auto zar-scroll">
      <ScreenHeader
        title="Karaoke Dinilai"
        subtitle="Penilaian nada, irama & pengucapan"
        onBack={() => onNavigate(4)}
      />

      <div className="px-4 pb-4 space-y-3.5">
        {/* Vocal cut toggle */}
        <div className="zar-glass rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="text-white font-semibold">Hilangkan Vokal (Karaoke)</span>
          <ToggleSwitch checked={karaokeVocalCut} onChange={onToggleVocalCut} />
        </div>

        {/* Active lyric spotlight */}
        <div className="zar-glass-neon rounded-3xl p-3.5 text-center space-y-1">
          <div className="text-[10px] text-white/60">{track.title}</div>
          <div className="font-display text-sm font-bold text-[#65ff4a]">
            {track.lyrics[activeIdx]?.text || track.title}
          </div>
          <div className="text-[11px] text-white/50">
            {track.lyrics[activeIdx + 1]?.text || ''}
          </div>
        </div>

        {/* Score Circle */}
        <div className="flex flex-col items-center">
          <div
            className="w-36 h-36 rounded-full flex items-center justify-center relative"
            style={{
              background: `conic-gradient(#65ff4a 0% ${ringPct * 0.65}%, #a855f7 ${ringPct}%, rgba(255,255,255,0.1) ${ringPct}% 100%)`,
              boxShadow: '0 0 28px rgba(101,255,74,0.28)',
            }}
          >
            <div className="w-[122px] h-[122px] rounded-full bg-[#070914] flex flex-col items-center justify-center">
              <span className="text-[10px] text-white/60">Nilai</span>
              <span className="font-display text-4xl font-extrabold text-white tabular-nums leading-none">
                {total}
              </span>
              <span className="text-[10px] font-semibold text-[#65ff4a] mt-0.5">{ratingLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSinging((v) => !v)}
            className="mt-3 px-5 py-2 rounded-full zar-btn-neon text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            {singing ? 'Selesai Bernyanyi' : 'Mulai Mikrofon Karaoke'}
          </button>
        </div>

        {/* Breakdown metrics */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Nada', val: pitch, color: 'text-[#65ff4a]' },
            { label: 'Irama', val: rhythm, color: 'text-[#22d3ee]' },
            { label: 'Pengucapan', val: pronunciation, color: 'text-[#a855f7]' },
          ].map((m) => (
            <div key={m.label} className="zar-glass rounded-2xl p-2.5 text-center">
              <div className="text-[10px] text-white/60">{m.label}</div>
              <div className={`font-display text-xl font-bold tabular-nums ${m.color}`}>{m.val}</div>
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setSinging(false);
              setTotal(88);
              setPitch(89);
              setRhythm(86);
              setPronunciation(90);
              setSaved(false);
            }}
            className="py-2.5 rounded-full zar-glass text-xs font-semibold text-white flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Ulangi
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveScore({
                id: `ks-${Date.now()}`,
                trackId: track.id,
                title: track.title,
                artist: track.artist,
                total,
                pitch,
                rhythm,
                pronunciation,
                createdAt: 'Baru saja',
              });
              setSaved(true);
              setTimeout(() => setSaved(false), 1800);
            }}
            className="py-2.5 rounded-full zar-btn-neon text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
          >
            {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {saved ? 'Tersimpan!' : 'Simpan Skor'}
          </button>
        </div>

        {/* Best score history */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-white/75">Riwayat Skor Terbaik</div>
          {scores.slice(0, 3).map((s) => (
            <div key={s.id} className="zar-glass rounded-xl px-3 py-2 flex items-center justify-between text-xs">
              <div className="min-w-0">
                <div className="text-white font-semibold truncate">{s.title}</div>
                <div className="text-[10px] text-white/55">{s.createdAt}</div>
              </div>
              <span className="font-mono-num font-bold text-[#65ff4a]">{s.total}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   18 DOWNLOAD PINTAR
========================================================= */
export const SmartDownloadScreen: React.FC<{
  tracks: Track[];
  downloads: DownloadItem[];
  config: SmartDownloadConfig;
  onUpdateConfig: (p: Partial<SmartDownloadConfig>) => void;
  onTogglePause: (trackId: string) => void;
  onStartDownload: (track: Track) => void;
  onRemoveDownload: (trackId: string) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({
  tracks,
  downloads,
  config,
  onUpdateConfig,
  onTogglePause,
  onStartDownload,
  onRemoveDownload,
  onNavigate,
}) => {
  const [confirmClearId, setConfirmClearId] = useState<string | null>(null);
  const usedGB = (
    downloads.reduce((sum, d) => sum + (d.sizeMB * (d.progress / 100)), 0) / 1024 + 2.38
  ).toFixed(2);
  const barPct = Math.min(100, (Number(usedGB) / config.maxStorageGB) * 100);

  return (
    <div className="flex-1 flex flex-col overflow-y-auto zar-scroll">
      <ScreenHeader
        title="Download Pintar"
        subtitle="Lirik & foto pencipta ikut tersimpan"
        onBack={() => onNavigate(5)}
      />

      <div className="px-4 pb-4 space-y-3.5">
        {/* WiFi only + storage meter */}
        <div className="zar-glass-neon rounded-2xl p-3 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-white font-semibold">
              <Wifi className="w-4 h-4 text-[#65ff4a]" /> Hanya saat WiFi
            </span>
            <ToggleSwitch checked={config.wifiOnly} onChange={(v) => onUpdateConfig({ wifiOnly: v })} />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-white/75">Penyimpanan</span>
              <span className="text-[#65ff4a] font-mono-num">
                {usedGB} GB / {config.maxStorageGB} GB
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#65ff4a] via-[#22d3ee] to-[#a855f7]"
                style={{ width: `${barPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Download List */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Daftar Download</span>
            {tracks.some((t) => !downloads.some((d) => d.trackId === t.id)) && (
              <button
                type="button"
                onClick={() => {
                  const next = tracks.find((t) => !downloads.some((d) => d.trackId === t.id));
                  if (next) onStartDownload(next);
                }}
                className="text-[10px] text-[#65ff4a] font-semibold cursor-pointer flex items-center gap-1"
              >
                <Download className="w-3 h-3" /> Unduh Berikutnya
              </button>
            )}
          </div>

          {downloads.map((d) => {
            const tr = tracks.find((t) => t.id === d.trackId);
            if (!tr) return null;
            return (
              <div key={d.trackId} className="zar-glass rounded-2xl p-2.5 space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <TrackCover track={tr} className="w-10 h-10 rounded-xl shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white truncate">{tr.title}</div>
                    <div className="text-[10px] text-white/55 truncate">
                      {tr.artist} · {d.sizeMB.toFixed(2)} MB
                    </div>
                  </div>
                  {d.status !== 'selesai' ? (
                    <button
                      type="button"
                      onClick={() => onTogglePause(d.trackId)}
                      className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#65ff4a] cursor-pointer"
                    >
                      {d.status === 'mengunduh' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearId(d.trackId)}
                      className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-rose-400 cursor-pointer"
                      aria-label="Hapus download"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {d.status !== 'selesai' ? (
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#65ff4a] to-[#22d3ee]"
                        style={{ width: `${d.progress}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono-num text-[#65ff4a]">{d.progress}%</span>
                  </div>
                ) : (
                  <div className="text-[9px] text-[#65ff4a]">Tersimpan offline • Termasuk lirik & foto</div>
                )}

                {confirmClearId === d.trackId && (
                  <div className="flex items-center justify-between bg-rose-500/15 rounded-xl px-2.5 py-1.5 text-[10px]">
                    <span className="text-rose-200">Hapus file offline ini?</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onRemoveDownload(d.trackId);
                          setConfirmClearId(null);
                        }}
                        className="font-bold text-rose-300 cursor-pointer"
                      >
                        Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearId(null)}
                        className="text-white/70 cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Audio quality & auto favorites */}
        <div className="zar-glass rounded-2xl p-3 space-y-2.5 text-xs">
          <div className="font-semibold text-white">Kualitas Audio Unduhan</div>
          <div className="grid grid-cols-4 gap-1">
            {(['Otomatis', '320 kbps', '160 kbps', '96 kbps'] as const).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onUpdateConfig({ quality: q })}
                className={`py-1.5 rounded-xl text-[10px] font-semibold cursor-pointer ${
                  config.quality === q ? 'zar-btn-neon' : 'bg-white/5 text-white/70'
                }`}
              >
                {q === 'Otomatis' ? 'Otomatis' : q.replace(' kbps', '')}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-white/85">Otomatis: Playlist Favorit</span>
            <ToggleSwitch
              checked={config.autoFavorites}
              onChange={(v) => onUpdateConfig({ autoFavorites: v })}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   19 BAGIKAN POTONGAN LAGU (Canvas Clip Generator 9:16/1:1/16:9)
========================================================= */
export const ShareClipScreen: React.FC<{
  track: Track;
  currentLyric: string;
  onNavigate: (s: ScreenId) => void;
}> = ({ track, currentLyric, onNavigate }) => {
  const [ratio, setRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [startSec, setStartSec] = useState(12);
  const [clipLen, setClipLen] = useState(16);
  const [customText, setCustomText] = useState('');
  const [showLyrics, setShowLyrics] = useState(true);
  const [exported, setExported] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const dims =
    ratio === '9:16' ? { w: 360, h: 640 } : ratio === '1:1' ? { w: 420, h: 420 } : { w: 560, h: 315 };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = dims.w;
    canvas.height = dims.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, dims.w, dims.h);
    grad.addColorStop(0, track.palette[2]);
    grad.addColorStop(0.55, track.palette[1]);
    grad.addColorStop(1, track.palette[0]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, dims.w, dims.h);

    ctx.fillStyle = 'rgba(5,6,11,0.52)';
    ctx.fillRect(0, 0, dims.w, dims.h);

    // Neon glass frame
    ctx.strokeStyle = 'rgba(101,255,74,0.65)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, dims.w - 28, dims.h - 28);

    // Waveform bars
    const barCount = 24;
    for (let i = 0; i < barCount; i++) {
      const h = 14 + Math.abs(Math.sin(i * 0.65 + startSec)) * 42;
      ctx.fillStyle = i % 2 === 0 ? '#65ff4a' : '#a855f7';
      const x = (dims.w - barCount * 9) / 2 + i * 9;
      ctx.fillRect(x, dims.h * 0.56 - h / 2, 5, h);
    }

    // Track Title & Artist
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(track.title.slice(0, 26), dims.w / 2, dims.h * 0.28);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '14px sans-serif';
    ctx.fillText(track.artist, dims.w / 2, dims.h * 0.34);

    if (showLyrics) {
      ctx.fillStyle = '#65ff4a';
      ctx.font = 'bold 15px sans-serif';
      const text = (currentLyric || track.lyrics[0]?.text || '').slice(0, 42);
      ctx.fillText(text, dims.w / 2, dims.h * 0.72);
    }

    if (customText.trim()) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'italic 13px sans-serif';
      ctx.fillText(customText.slice(0, 38), dims.w / 2, dims.h * 0.8);
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '11px sans-serif';
    ctx.fillText(`ZarMusic • Tanpa Watermark Iklan`, dims.w / 2, dims.h - 26);
  }, [dims.w, dims.h, track, startSec, currentLyric, customText, showLyrics]);

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `ZarMusic-${track.title.replace(/\s+/g, '_')}.png`;
    a.click();
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto zar-scroll">
      <ScreenHeader
        title="Bagikan Potongan Lagu"
        subtitle="15–30 detik • Tanpa watermark iklan"
        onBack={() => onNavigate(4)}
      />

      <div className="px-4 pb-4 space-y-3">
        {/* Live Canvas Preview */}
        <div className="flex justify-center zar-glass rounded-3xl p-3">
          <canvas
            ref={canvasRef}
            className="rounded-2xl max-h-56 w-auto shadow-2xl border border-white/15"
          />
        </div>

        {/* Ratio selector */}
        <div className="grid grid-cols-3 gap-2">
          {(['9:16', '1:1', '16:9'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRatio(r)}
              className={`py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                ratio === r ? 'zar-btn-neon' : 'zar-glass text-white/75'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Trim sliders */}
        <div className="zar-glass rounded-2xl p-3 space-y-2 text-xs">
          <div className="flex justify-between tabular-nums">
            <span className="text-white/80">Mulai: {formatTime(startSec)}</span>
            <span className="text-[#65ff4a] font-bold">Durasi: {clipLen} detik</span>
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(30, track.duration - 30)}
            value={startSec}
            onChange={(e) => setStartSec(Number(e.target.value))}
            className="w-full zar-range"
          />
          <input
            type="range"
            min={15}
            max={30}
            value={clipLen}
            onChange={(e) => setClipLen(Number(e.target.value))}
            className="w-full zar-range"
          />
        </div>

        {/* Custom text & lyrics toggle */}
        <div className="zar-glass rounded-2xl p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-white">Lirik Berjalan Aktif</span>
            <ToggleSwitch checked={showLyrics} onChange={setShowLyrics} />
          </div>
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Tambah teks sendiri (opsional)..."
            className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white outline-none"
          />
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="w-full py-2.5 rounded-full zar-btn-neon text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {exported ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
          {exported ? 'Tersimpan untuk WA / IG!' : 'Bagikan Potongan ke WA / IG'}
        </button>
      </div>
    </div>
  );
};

/* =========================================================
   20 MODE HEMAT
========================================================= */
export const SaverModeScreen: React.FC<{
  saver: SaverConfig;
  onUpdate: (p: Partial<SaverConfig>) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({ saver, onUpdate, onNavigate }) => {
  const allOn = saver.dataSaver && saver.batterySaver && saver.audioOnly;
  const pctSaved = Math.round((saver.savedTodayMB / (saver.usedTodayMB + saver.savedTodayMB || 1)) * 100);

  return (
    <div className="flex-1 flex flex-col overflow-y-auto zar-scroll">
      <ScreenHeader
        title="Mode Hemat"
        subtitle="Hemat data & baterai tanpa jeda musik"
        onBack={() => onNavigate(9)}
      />

      <div className="px-4 pb-4 space-y-3.5">
        <div className="zar-glass rounded-2xl divide-y divide-white/10 text-xs">
          <div className="p-3.5 flex items-center justify-between gap-2">
            <div>
              <div className="font-bold text-white">Hemat Data</div>
              <div className="text-[10px] text-white/55">Kualitas adaptif sesuai sinyal</div>
            </div>
            <ToggleSwitch checked={saver.dataSaver} onChange={(v) => onUpdate({ dataSaver: v })} />
          </div>
          <div className="p-3.5 flex items-center justify-between gap-2">
            <div>
              <div className="font-bold text-white">Hemat Baterai</div>
              <div className="text-[10px] text-white/55">Matikan blur & animasi berat</div>
            </div>
            <ToggleSwitch checked={saver.batterySaver} onChange={(v) => onUpdate({ batterySaver: v })} />
          </div>
          <div className="p-3.5 flex items-center justify-between gap-2">
            <div>
              <div className="font-bold text-white">Hanya Audio</div>
              <div className="text-[10px] text-white/55">Sembunyikan sampul saat hemat</div>
            </div>
            <ToggleSwitch checked={saver.audioOnly} onChange={(v) => onUpdate({ audioOnly: v })} />
          </div>
        </div>

        {/* Today's usage card */}
        <div className="zar-glass-neon rounded-3xl p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">Penggunaan Hari Ini</span>
            <span className="text-[#65ff4a] font-bold tabular-nums">-{pctSaved}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#65ff4a] to-[#22c55e]"
              style={{ width: `${Math.min(100, pctSaved)}%` }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
            <div>
              <div className="text-[10px] text-white/55">Data Dipakai</div>
              <div className="font-mono-num text-base font-bold text-white">{saver.usedTodayMB} MB</div>
            </div>
            <div>
              <div className="text-[10px] text-white/55">Berhasil Dihemat</div>
              <div className="font-mono-num text-base font-bold text-[#65ff4a]">{saver.savedTodayMB} MB</div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onUpdate({
              dataSaver: !allOn,
              batterySaver: !allOn,
              audioOnly: !allOn,
            })
          }
          className="w-full py-3 rounded-full zar-btn-neon text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <BatteryCharging className="w-4 h-4" />
          {allOn ? 'Matikan Mode Hemat' : 'Aktifkan Mode Hemat'}
        </button>
      </div>
    </div>
  );
};

/* =========================================================
   21 JADWAL PLAYLIST
========================================================= */
export const ScheduleScreen: React.FC<{
  schedules: ScheduleItem[];
  playlists: Playlist[];
  onToggleSchedule: (id: string) => void;
  onAddSchedule: (s: Omit<ScheduleItem, 'id'>) => void;
  onDeleteSchedule: (id: string) => void;
  onPlayMood: (m: MoodId) => void;
  onNavigate: (s: ScreenId) => void;
}> = ({
  schedules,
  playlists,
  onToggleSchedule,
  onAddSchedule,
  onDeleteSchedule,
  onPlayMood,
  onNavigate,
}) => {
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState('');
  const [startTime, setStartTime] = useState('07:00');
  const [endTime, setEndTime] = useState('09:00');
  const [mood, setMood] = useState<MoodId>('Semangat');
  const [playlistId, setPlaylistId] = useState(playlists[0]?.id || 'pl-pagi');

  const submit = () => {
    if (!label.trim()) return;
    onAddSchedule({
      label: label.trim(),
      startTime,
      endTime,
      days: 'Setiap Hari',
      mood,
      playlistId,
      enabled: true,
      allowInterrupt: false,
    });
    setLabel('');
    setAdding(false);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto zar-scroll">
      <ScreenHeader
        title="Jadwal Playlist"
        subtitle="Otomatis ganti halus (crossfade)"
        onBack={() => onNavigate(9)}
        right={
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="w-9 h-9 rounded-full zar-btn-neon flex items-center justify-center cursor-pointer"
            aria-label="Tambah Jadwal"
          >
            <Plus className="w-5 h-5" />
          </button>
        }
      />

      <div className="px-4 pb-4 space-y-2.5">
        {adding && (
          <div className="zar-glass-neon rounded-2xl p-3 space-y-2 text-xs">
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Nama jadwal (mis. Sore Santai)"
              className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-white outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="rounded-xl bg-[#0d1120] border border-white/15 px-2.5 py-1.5 text-white outline-none"
              />
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="rounded-xl bg-[#0d1120] border border-white/15 px-2.5 py-1.5 text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value as MoodId)}
                className="rounded-xl bg-[#0d1120] border border-white/15 px-2.5 py-1.5 text-white outline-none"
              >
                {MOODS.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
              <select
                value={playlistId}
                onChange={(e) => setPlaylistId(e.target.value)}
                className="rounded-xl bg-[#0d1120] border border-white/15 px-2.5 py-1.5 text-white outline-none"
              >
                {playlists.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={submit}
              className="w-full py-2 rounded-full zar-btn-neon font-bold cursor-pointer"
            >
              Simpan Jadwal
            </button>
          </div>
        )}

        {schedules.map((sch) => (
          <div key={sch.id} className="zar-glass rounded-2xl p-3 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-[#65ff4a] shrink-0">
                  <CalendarClock className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{sch.label}</div>
                  <div className="text-[10px] text-white/60 tabular-nums">
                    {sch.startTime}–{sch.endTime} · {sch.days}
                  </div>
                </div>
              </div>
              <ToggleSwitch checked={sch.enabled} onChange={() => onToggleSchedule(sch.id)} />
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[10px]">
              <button
                type="button"
                onClick={() => onPlayMood(sch.mood)}
                className="text-[#65ff4a] font-semibold cursor-pointer"
              >
                Putar Mood: {sch.mood}
              </button>
              <button
                type="button"
                onClick={() => onDeleteSchedule(sch.id)}
                className="text-white/50 hover:text-rose-400 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" /> Hapus
              </button>
            </div>
          </div>
        ))}

        <p className="text-[10px] text-white/50 text-center pt-1">
          Tidak mengganti lagu saat Anda sedang Karaoke atau Mode Mobil aktif.
        </p>
      </div>
    </div>
  );
};
