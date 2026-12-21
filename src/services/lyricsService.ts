import { LyricLine, Track } from '../types/zar';

const LYRICS_CACHE_KEY = 'zarmusic_lyrics_cache_v1';

const WORD_DICTIONARY: Record<string, string> = {
  // EN -> ID
  city: 'kota',
  lights: 'lampu-lampu / cahaya',
  glowing: 'bersinar terang',
  glass: 'kaca',
  chasing: 'mengejar',
  quiet: 'tenang / hening',
  echoes: 'gema',
  night: 'malam',
  heart: 'hati',
  drifting: 'melayang / hanyut',
  star: 'bintang',
  stars: 'bintang-bintang',
  rhythm: 'irama',
  close: 'dekat',
  dawn: 'fajar',
  music: 'musik',
  breathe: 'bernapas',
  neon: 'cahaya neon',
  rain: 'hujan',
  run: 'berlari',
  dark: 'gelap',
  light: 'cahaya',
  bass: 'nada rendah (bass)',
  floor: 'lantai',
  faster: 'lebih cepat',
  strong: 'kuat',
  // ID -> EN
  senja: 'dusk / twilight',
  lampu: 'lamp / light',
  redup: 'dim / fading',
  doa: 'prayer',
  sayang: 'dear / beloved',
  jumpa: 'meet',
  waktu: 'time',
  nada: 'tone / melody',
  hujan: 'rain',
  luka: 'wound / ache',
  malam: 'night',
  bintang: 'star',
  mimpi: 'dream',
  pelangi: 'rainbow',
  pagi: 'morning',
  tenang: 'calm / peaceful',
  cahaya: 'glow / light',
  hati: 'heart',
  kenangan: 'memory',
  langit: 'sky',
};

export function lookupWordMeaning(rawWord: string): string {
  const clean = rawWord.toLowerCase().replace(/[^a-zA-Z0-9-]/g, '');
  if (!clean) return 'Ketuk kata lain untuk melihat artinya';
  return (
    WORD_DICTIONARY[clean] ||
    `Arti kontekstual kata "${clean}" tersimpan untuk latihan lirik offline.`
  );
}

export function parseLrc(lrc: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const regex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]\s*(.*)/;
  for (const raw of lrc.split('\n')) {
    const m = raw.match(regex);
    if (!m) continue;
    const min = Number(m[1]);
    const sec = Number(m[2]);
    const text = (m[4] || '').trim();
    if (!text) continue;
    lines.push({
      time: min * 60 + sec,
      text,
      idText: translateLineOffline(text),
    });
  }
  return lines;
}

export function translateLineOffline(line: string): string {
  const words = line.split(/\s+/);
  let hit = 0;
  const translated = words.map((w) => {
    const clean = w.toLowerCase().replace(/[^a-z]/g, '');
    if (WORD_DICTIONARY[clean]) {
      hit += 1;
      return WORD_DICTIONARY[clean].split('/')[0].trim();
    }
    return w;
  });
  if (hit === 0) return line;
  return translated.join(' ');
}

export async function fetchSyncedLyrics(track: Track): Promise<LyricLine[]> {
  // Check local offline cache first
  try {
    const cacheRaw = localStorage.getItem(LYRICS_CACHE_KEY);
    if (cacheRaw) {
      const cache = JSON.parse(cacheRaw);
      if (cache[track.id] && Array.isArray(cache[track.id]) && cache[track.id].length > 0) {
        return cache[track.id];
      }
    }
  } catch {
    // ignore storage errors
  }

  // Try free LRCLIB API (no API key needed)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://lrclib.net/api/get?artist_name=${encodeURIComponent(track.artist)}&track_name=${encodeURIComponent(track.title)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data?.syncedLyrics) {
        const parsed = parseLrc(data.syncedLyrics);
        if (parsed.length > 0) {
          saveLyricsCache(track.id, parsed);
          return parsed;
        }
      }
    }
  } catch {
    // gracefully return built-in synced lyrics
  }

  return track.lyrics;
}

export function saveLyricsCache(trackId: string, lines: LyricLine[]) {
  try {
    const raw = localStorage.getItem(LYRICS_CACHE_KEY);
    const cache = raw ? JSON.parse(raw) : {};
    cache[trackId] = lines;
    localStorage.setItem(LYRICS_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore quota errors
  }
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}
