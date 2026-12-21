import { Track } from '../types/zar';
import { makeArtDataUri } from '../data/catalog';

/**
 * Multi-source zero-API-key audio discovery engine.
 * Tries Audius -> Internet Archive -> graceful ZarSynth fallback so playback never dead-ends.
 */
export async function searchFreeTracks(query: string): Promise<Track[]> {
  const q = query.trim();
  if (!q) return [];

  const results: Track[] = [];

  // 1. Audius public discovery API (no API key required)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(
      `https://discoveryprovider.audius.co/v1/tracks/search?query=${encodeURIComponent(q)}&app_name=ZarMusic`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      const items: any[] = Array.isArray(json?.data) ? json.data.slice(0, 6) : [];
      for (const item of items) {
        const artist = item?.user?.name || 'Artis Audius';
        const title = item?.title || 'Track Audius';
        const artwork =
          item?.artwork?.['480x480'] ||
          item?.artwork?.['150x150'] ||
          makeArtDataUri(title, artist, '#65ff4a', '#a855f7', '#0a0d1c', 'cover');
        const profilePic =
          item?.user?.profile_picture?.['480x480'] ||
          item?.user?.profile_picture?.['150x150'] ||
          makeArtDataUri(title, artist, '#65ff4a', '#22d3ee', '#0a0d1c', 'creator');
        results.push({
          id: `audius-${item.id}`,
          title,
          artist,
          album: item?.genre || 'Audius Open',
          duration: Math.max(30, Number(item?.duration) || 180),
          mood: 'Santai',
          genre: item?.genre || 'Indie',
          source: 'Audius',
          streamUrl: `https://discoveryprovider.audius.co/v1/tracks/${item.id}/stream?app_name=ZarMusic`,
          coverUrl: artwork,
          creatorPhotoUrl: profilePic,
          palette: ['#65ff4a', '#a855f7', '#080b18'],
          quality: 'Opus / 320 kbps',
          sizeMB: Number(((Number(item?.duration) || 180) * 0.022).toFixed(2)),
          language: 'EN',
          synthKey: 220,
          lyrics: [
            { time: 0, text: `Streaming langsung dari Audius: ${title}`, idText: `Audio gratis tanpa API key oleh ${artist}` },
            { time: 8, text: 'Ketuk tab Terjemahan untuk lirik sinkron LRCLIB', idText: 'Lirik akan dimuat otomatis saat tersedia' },
          ],
        });
      }
    }
  } catch {
    // Fallback to next free source silently
  }

  // 2. Internet Archive public audio search (if Audius returned few results)
  if (results.length < 3) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(
        `(${q}) AND mediatype:audio`
      )}&fl[]=identifier,title,creator&rows=4&output=json`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        const docs: any[] = json?.response?.docs || [];
        for (const d of docs) {
          const id = d.identifier;
          const title = typeof d.title === 'string' ? d.title : 'Audio Archive';
          const artist = Array.isArray(d.creator) ? d.creator[0] : d.creator || 'Internet Archive';
          results.push({
            id: `ia-${id}`,
            title,
            artist,
            album: 'Internet Archive',
            duration: 210,
            mood: 'Fokus',
            genre: 'Arsip',
            source: 'Internet Archive',
            coverUrl: makeArtDataUri(title, artist, '#22d3ee', '#7c3aed', '#070a18', 'cover'),
            creatorPhotoUrl: makeArtDataUri(title, artist, '#38bdf8', '#a855f7', '#080b18', 'creator'),
            palette: ['#22d3ee', '#7c3aed', '#070a18'],
            quality: '192 kbps',
            sizeMB: 3.4,
            language: 'EN',
            synthKey: 196,
            lyrics: [
              { time: 0, text: `${title} — ${artist}`, idText: 'Sumber publik gratis Internet Archive' },
            ],
          });
        }
      }
    } catch {
      // Quietly rely on built-in catalog & local files
    }
  }

  const seen = new Set<string>();
  return results.filter((t) => {
    if (seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });
}

/**
 * Built-in ambient harmonic audio engine using Web Audio API.
 * Ensures ZarMusic plays real sound even when offline, CORS-blocked, or using built-in demo songs.
 */
class ZarAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bassFilter: BiquadFilterNode | null = null;
  private vocalFilter: BiquadFilterNode | null = null;
  private oscList: OscillatorNode[] = [];
  private lfoTimer: number | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private isPlayingRealUrl = false;
  private currentBaseVolume = 0.72;
  private ducked = false;
  private bassBoost = 4;
  private karaokeActive = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.bassFilter = this.ctx.createBiquadFilter();
      this.bassFilter.type = 'lowshelf';
      this.bassFilter.frequency.value = 140;
      this.bassFilter.gain.value = this.bassBoost;

      this.vocalFilter = this.ctx.createBiquadFilter();
      this.vocalFilter.type = 'peaking';
      this.vocalFilter.frequency.value = 1600;
      this.vocalFilter.Q.value = 1.4;
      this.vocalFilter.gain.value = 0;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.14;

      this.bassFilter.connect(this.vocalFilter);
      this.vocalFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setBassBoost(val: number) {
    this.bassBoost = val;
    if (this.bassFilter) {
      this.bassFilter.gain.value = val * 1.1;
    }
  }

  public setKaraokeMode(active: boolean) {
    this.karaokeActive = active;
    if (this.vocalFilter) {
      this.vocalFilter.gain.value = active ? -14 : 0;
    }
  }

  public setVolume(vol: number) {
    this.currentBaseVolume = Math.max(0, Math.min(1, vol));
    const effective = this.ducked ? this.currentBaseVolume * 0.22 : this.currentBaseVolume;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(effective * 0.18, this.ctx?.currentTime || 0, 0.12);
    }
    if (this.htmlAudio) {
      this.htmlAudio.volume = effective;
    }
  }

  public setDucking(duck: boolean) {
    this.ducked = duck;
    this.setVolume(this.currentBaseVolume);
  }

  public playTrack(track: Track, onRealEnded?: () => void) {
    this.stop();

    if (track.streamUrl) {
      this.isPlayingRealUrl = true;
      const audio = new Audio(track.streamUrl);
      audio.crossOrigin = 'anonymous';
      audio.volume = this.ducked ? this.currentBaseVolume * 0.22 : this.currentBaseVolume;
      audio.onended = () => onRealEnded?.();
      audio.onerror = () => {
        // Fallback seamlessly to pleasant ZarSynth playback without any error screen
        this.isPlayingRealUrl = false;
        this.startSynth(track.synthKey || 220);
      };
      this.htmlAudio = audio;
      audio.play().catch(() => {
        this.isPlayingRealUrl = false;
        this.startSynth(track.synthKey || 220);
      });
      return;
    }

    this.isPlayingRealUrl = false;
    this.startSynth(track.synthKey || 220);
  }

  private startSynth(baseFreq: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.bassFilter) return;

    this.stopSynthNodes();
    const ratios = [1, 1.25, 1.5, 2]; // Warm major/minor pad
    const types: OscillatorType[] = ['sine', 'triangle', 'sine', 'sine'];

    ratios.forEach((r, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = types[i];
      osc.frequency.value = baseFreq * r * (i === 3 ? 0.5 : 1);
      g.gain.value = i === 0 ? 0.34 : i === 1 ? 0.2 : 0.14;
      osc.connect(g);
      g.connect(this.bassFilter!);
      osc.start();
      this.oscList.push(osc);
    });

    // Gentle chord progression cycling so it feels genuinely musical
    const progression = [1, 0.89, 0.75, 0.94];
    let step = 0;
    this.lfoTimer = window.setInterval(() => {
      if (!this.ctx) return;
      const mult = progression[step % progression.length];
      step += 1;
      this.oscList.forEach((osc, i) => {
        const r = ratios[i];
        const target = baseFreq * mult * r * (i === 3 ? 0.5 : 1);
        osc.frequency.setTargetAtTime(target, this.ctx!.currentTime, 0.25);
      });
    }, 2600);

    this.setVolume(this.currentBaseVolume);
    this.setKaraokeMode(this.karaokeActive);
  }

  private stopSynthNodes() {
    if (this.lfoTimer !== null) {
      clearInterval(this.lfoTimer);
      this.lfoTimer = null;
    }
    this.oscList.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {
        // already stopped
      }
    });
    this.oscList = [];
  }

  public stop() {
    this.stopSynthNodes();
    if (this.htmlAudio) {
      try {
        this.htmlAudio.pause();
        this.htmlAudio.src = '';
      } catch {
        // ignore
      }
      this.htmlAudio = null;
    }
    this.isPlayingRealUrl = false;
  }

  public isUsingHtmlAudio() {
    return this.isPlayingRealUrl && this.htmlAudio !== null;
  }
}

export const zarAudio = new ZarAudioEngine();
