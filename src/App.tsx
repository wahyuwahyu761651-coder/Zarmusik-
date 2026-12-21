import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Lock,
  Radio,
  RotateCw,
  Upload,
  Zap,
  BatteryCharging,
  Volume2,
  X,
} from 'lucide-react';
import {
  ALL_SCREENS,
  AppearanceConfig,
  ChatMessage,
  DynamicPlayerConfig,
  MoodId,
  PersistedState,
  RecognitionRecord,
  ScheduleItem,
  ScreenId,
  Track,
} from './types/zar';
import { createInitialState, INITIAL_TRACKS, makeArtDataUri } from './data/catalog';
import { searchFreeTracks, zarAudio } from './services/musicEngine';
import { fetchSyncedLyrics } from './services/lyricsService';
import { ZarWordmark } from './components/ZarLogo';
import { BottomNavBar, MiniPlayerBar, PhoneStatusBar, ToggleSwitch, TrackCover } from './components/SharedUI';
import { DynamicIslandWidget } from './components/DynamicIslandOverlay';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallBanner';
import {
  HomeScreen,
  LibraryScreen,
  PlayerScreen,
  RecognizeScreen,
  SearchScreen,
} from './screens/Screens01to05';
import {
  AiAgentScreen,
  AppearancePanelContent,
  AppearanceScreen,
  DynamicPlayerScreen,
  LockGlassCardLandscape,
  LockScreenView,
  ProfileScreen,
} from './screens/Screens06to11';
import {
  AiDjScreen,
  CarModeScreen,
  HomeWidgetScreen,
  HummingScreen,
  LyricsTranslationScreen,
} from './screens/Screens12to16';
import {
  KaraokeScreen,
  SaverModeScreen,
  ScheduleScreen,
  ShareClipScreen,
  SmartDownloadScreen,
} from './screens/Screens17to21';

const STORAGE_KEY = 'zarmusic_persisted_v1';

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile || {}) },
      dynamicPlayer: { ...base.dynamicPlayer, ...(parsed.dynamicPlayer || {}) },
      appearance: { ...base.appearance, ...(parsed.appearance || {}) },
      widget: { ...base.widget, ...(parsed.widget || {}) },
      aiDj: { ...base.aiDj, ...(parsed.aiDj || {}) },
      smartDownload: { ...base.smartDownload, ...(parsed.smartDownload || {}) },
      saver: { ...base.saver, ...(parsed.saver || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadState);
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [activeScreen, setActiveScreen] = useState<ScreenId>(1);
  const [currentTrackId, setCurrentTrackId] = useState<string>(INITIAL_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(18);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [volume, setVolume] = useState(0.76);
  const [karaokeVocalCut, setKaraokeVocalCut] = useState(false);
  const [djSpeaking, setDjSpeaking] = useState(false);
  const [appearanceSheetOpen, setAppearanceSheetOpen] = useState(false);
  const [islandHidden, setIslandHidden] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const desktopFileRef = useRef<HTMLInputElement>(null);

  const currentTrack = useMemo(
    () => tracks.find((t) => t.id === currentTrackId) || tracks[0],
    [tracks, currentTrackId]
  );

  // Persist state locally without any paid backend
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota
    }
  }, [state]);

  // Dynamic theme colors follow active song / creator photo smoothly
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--zar-dyn-1', currentTrack.palette[0]);
    root.style.setProperty('--zar-dyn-2', currentTrack.palette[1]);
    root.style.setProperty('--zar-dyn-glow', `${currentTrack.palette[0]}36`);
    root.style.setProperty('--zar-dyn-glow-2', `${currentTrack.palette[1]}3d`);
  }, [currentTrack]);

  // Show helper toast
  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  }, []);

  // Load LRCLIB synced lyrics when track changes
  useEffect(() => {
    let alive = true;
    fetchSyncedLyrics(currentTrack).then((lines) => {
      if (!alive || !lines.length) return;
      setTracks((prev) =>
        prev.map((t) => (t.id === currentTrack.id ? { ...t, lyrics: lines } : t))
      );
    });
    return () => {
      alive = false;
    };
  }, [currentTrack.id]);

  // Sync audio engine controls
  useEffect(() => {
    zarAudio.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    zarAudio.setBassBoost(state.settings.bassBoost);
  }, [state.settings.bassBoost]);

  useEffect(() => {
    zarAudio.setKaraokeMode(karaokeVocalCut);
  }, [karaokeVocalCut]);

  // Playback progress ticker
  useEffect(() => {
    if (!isPlaying) return;
    const iv = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= currentTrack.duration) {
          if (repeat) return 0;
          handleNext();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [isPlaying, currentTrack.duration, repeat]);

  // Smart download simulated progress ticker
  useEffect(() => {
    const hasActive = state.downloads.some((d) => d.status === 'mengunduh');
    if (!hasActive) return;
    const iv = window.setInterval(() => {
      setState((prev) => ({
        ...prev,
        downloads: prev.downloads.map((d) => {
          if (d.status !== 'mengunduh') return d;
          const nextPct = Math.min(100, d.progress + 5);
          return {
            ...d,
            progress: nextPct,
            status: nextPct >= 100 ? 'selesai' : 'mengunduh',
          };
        }),
      }));
    }, 1400);
    return () => clearInterval(iv);
  }, [state.downloads]);

  const activeLyric = useMemo(() => {
    const lines = currentTrack.lyrics;
    if (!lines.length) return '';
    let idx = 0;
    for (let i = 0; i < lines.length; i++) {
      if (currentTime >= lines[i].time) idx = i;
    }
    return lines[idx]?.text || lines[0].text;
  }, [currentTrack.lyrics, currentTime]);

  const playTrack = useCallback((track: Track) => {
    setTracks((prev) => (prev.some((t) => t.id === track.id) ? prev : [track, ...prev]));
    setCurrentTrackId(track.id);
    setCurrentTime(0);
    setIsPlaying(true);
    zarAudio.playTrack(track, () => handleNext());
    setState((prev) => ({
      ...prev,
      recentIds: [track.id, ...prev.recentIds.filter((id) => id !== track.id)].slice(0, 12),
    }));
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        zarAudio.playTrack(currentTrack, () => handleNext());
      } else {
        zarAudio.stop();
      }
      return next;
    });
  }, [currentTrack]);

  const handleNext = useCallback(() => {
    const idx = tracks.findIndex((t) => t.id === currentTrackId);
    const nextIdx = shuffle
      ? Math.floor(Math.random() * tracks.length)
      : (idx + 1) % tracks.length;
    const nextTrack = tracks[nextIdx] || tracks[0];
    setCurrentTrackId(nextTrack.id);
    setCurrentTime(0);
    if (isPlaying) {
      zarAudio.playTrack(nextTrack, () => handleNext());
    }
  }, [tracks, currentTrackId, shuffle, isPlaying]);

  const handlePrev = useCallback(() => {
    if (currentTime > 5) {
      setCurrentTime(0);
      return;
    }
    const idx = tracks.findIndex((t) => t.id === currentTrackId);
    const prevIdx = (idx - 1 + tracks.length) % tracks.length;
    const prevTrack = tracks[prevIdx] || tracks[0];
    setCurrentTrackId(prevTrack.id);
    setCurrentTime(0);
    if (isPlaying) {
      zarAudio.playTrack(prevTrack, () => handleNext());
    }
  }, [tracks, currentTrackId, currentTime, isPlaying, handleNext]);

  const toggleLike = (id: string) => {
    setState((prev) => {
      const liked = prev.likedIds.includes(id);
      return {
        ...prev,
        likedIds: liked ? prev.likedIds.filter((x) => x !== id) : [id, ...prev.likedIds],
      };
    });
  };

  const playMood = (mood: MoodId) => {
    const match = tracks.find((t) => t.mood === mood) || tracks[0];
    playTrack(match);
    setActiveScreen(4);
    notify(`Memutar mood ${mood}: ${match.title}`);
  };

  const handleUploadLocalFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: Track[] = [];
    Array.from(files).forEach((file, i) => {
      const url = URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      added.push({
        id: `local-${Date.now()}-${i}`,
        title: cleanName,
        artist: 'MP3 Lokal HP',
        album: 'Penyimpanan HP',
        duration: 210,
        mood: 'Santai',
        genre: 'Lokal',
        source: 'MP3 Lokal',
        streamUrl: url,
        isLocal: true,
        coverUrl: makeArtDataUri(cleanName, 'MP3 Lokal', '#65ff4a', '#a855f7', '#080b16', 'cover'),
        creatorPhotoUrl: makeArtDataUri(cleanName, 'MP3 Lokal', '#65ff4a', '#22d3ee', '#080b16', 'creator'),
        palette: ['#65ff4a', '#a855f7', '#080b16'],
        quality: 'File Asli',
        sizeMB: Number((file.size / (1024 * 1024)).toFixed(2)),
        language: 'ID',
        lyrics: [{ time: 0, text: `Memutar file lokal: ${cleanName}`, idText: 'Tersimpan langsung di perangkat Anda' }],
      });
    });
    setTracks((prev) => [...added, ...prev]);
    if (added[0]) playTrack(added[0]);
    notify(`${added.length} MP3 HP berhasil ditambahkan`);
  };

  // Real Indonesian Web Speech AI DJ with automatic volume ducking
  const speakDj = () => {
    if (!('speechSynthesis' in window)) {
      setDjSpeaking(true);
      zarAudio.setDucking(true);
      setTimeout(() => {
        setDjSpeaking(false);
        zarAudio.setDucking(false);
      }, 3200);
      return;
    }
    window.speechSynthesis.cancel();
    const text =
      state.aiDj.style === 'semangat'
        ? `Yo ${state.profile.name}! Sekarang lagi mutar ${currentTrack.title} dari ${currentTrack.artist}. Energi ${currentTrack.mood} maksimal, selamat menikmati tanpa iklan!`
        : `Hai ${state.profile.name}, saat ini mengalun ${currentTrack.title} oleh ${currentTrack.artist}. Cocok banget buat menemani suasana ${currentTrack.mood} kamu.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.rate = state.aiDj.speed;
    utter.pitch = state.aiDj.voice === 'wanita' ? 1.18 : 0.88;
    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find((v) => v.lang.toLowerCase().includes('id'));
    if (idVoice) utter.voice = idVoice;
    utter.onstart = () => {
      setDjSpeaking(true);
      zarAudio.setDucking(true);
    };
    utter.onend = () => {
      setDjSpeaking(false);
      zarAudio.setDucking(false);
    };
    utter.onerror = () => {
      setDjSpeaking(false);
      zarAudio.setDucking(false);
    };
    window.speechSynthesis.speak(utter);
  };

  const stopDj = () => {
    window.speechSynthesis?.cancel();
    setDjSpeaking(false);
    zarAudio.setDucking(false);
  };

  // Zero-API-key Smart Local AI Agen
  const handleAgentSend = (text: string) => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text, time };
    const low = text.toLowerCase();

    let reply: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'agent',
      time,
      text: `Siap! Di ZarMusic semuanya gratis, tanpa iklan, dan tanpa API key. Anda bisa minta saya buatkan playlist mood, perbaiki masalah pemutaran, cek lirik, atau aktifkan Dynamic Player.`,
      actionLabel: 'Buka Player Sekarang',
      actionType: 'open-screen',
      actionPayload: '4',
    };

    if (low.includes('galau') || low.includes('sedih')) {
      reply = {
        id: `a-${Date.now() + 1}`,
        role: 'agent',
        time,
        text: `Saya pilihkan playlist Galau untuk malam Anda: "${tracks[0].title}" dan "${tracks[3]?.title || tracks[0].title}". Langsung saya siapkan untuk diputar halus.`,
        actionLabel: 'Putar Mood Galau',
        actionType: 'play-mood',
        actionPayload: 'Galau',
      };
    } else if (low.includes('playlist') || low.includes('buatkan')) {
      reply = {
        id: `a-${Date.now() + 1}`,
        role: 'agent',
        time,
        text: 'Saya buatkan playlist otomatis baru berisi lagu favorit & rekomendasi Santai Anda.',
        actionLabel: 'Buat & Simpan Playlist',
        actionType: 'create-playlist',
        actionPayload: 'Pilihan AI ZarMusic',
      };
    } else if (low.includes('lirik')) {
      reply = {
        id: `a-${Date.now() + 1}`,
        role: 'agent',
        time,
        text: `Lirik sinkron untuk "${currentTrack.title}" sudah siap lengkap dengan terjemahan offline dan fitur ketuk kata untuk lihat arti.`,
        actionLabel: 'Buka Lirik Terjemahan',
        actionType: 'open-screen',
        actionPayload: '14',
      };
    } else if (low.includes('berhenti') || low.includes('layar mati') || low.includes('lock')) {
      reply = {
        id: `a-${Date.now() + 1}`,
        role: 'agent',
        time,
        text: 'Solusi lagu berhenti saat layar mati:\n1. Buka Pengaturan HP → Baterai → ZarMusic → Tidak dibatasi.\n2. Pastikan izin Notifikasi & Latar Belakang aktif.\n3. Gunakan Mode Kartu Kaca atau Dynamic Player agar kontrol selalu siap.',
        actionLabel: 'Aktifkan Dynamic Player',
        actionType: 'toggle-dynamic',
      };
    } else if (low.includes('hemat') || low.includes('baterai') || low.includes('kuota')) {
      reply = {
        id: `a-${Date.now() + 1}`,
        role: 'agent',
        time,
        text: 'Saya bisa aktifkan Mode Hemat (mematikan animasi berat & hemat kuota) tanpa memutus lagu yang sedang jalan.',
        actionLabel: 'Aktifkan Mode Hemat',
        actionType: 'toggle-saver',
      };
    }

    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, userMsg, reply],
    }));
  };

  const executeAgentAction = (msg: ChatMessage) => {
    if (msg.actionType === 'play-mood' && msg.actionPayload) {
      playMood(msg.actionPayload as MoodId);
    } else if (msg.actionType === 'open-screen' && msg.actionPayload) {
      setActiveScreen(Number(msg.actionPayload) as ScreenId);
    } else if (msg.actionType === 'toggle-dynamic') {
      setState((p) => ({ ...p, dynamicPlayer: { ...p.dynamicPlayer, enabled: true } }));
      setIslandHidden(false);
      notify('Dynamic Player diaktifkan');
    } else if (msg.actionType === 'toggle-saver') {
      setState((p) => ({ ...p, saver: { ...p.saver, dataSaver: true, batterySaver: true } }));
      notify('Mode Hemat diaktifkan');
    } else if (msg.actionType === 'create-playlist') {
      const name = msg.actionPayload || 'Playlist AI Baru';
      setState((p) => ({
        ...p,
        playlists: [
          {
            id: `pl-${Date.now()}`,
            name,
            description: 'Dibuat oleh AI Agen lokal ZarMusic.',
            mood: 'Santai',
            trackIds: tracks.slice(0, 4).map((t) => t.id),
            gradient: ['#65ff4a', '#a855f7'],
            isCustom: true,
          },
          ...p.playlists,
        ],
      }));
      notify(`Playlist "${name}" tersimpan!`);
      setActiveScreen(5);
    }
  };

  const handleCarVoice = (cmd: string) => {
    const low = cmd.toLowerCase();
    if (low.includes('galau')) playMood('Galau');
    else if (low.includes('semangat')) playMood('Semangat');
    else if (low.includes('jeda') || low.includes('stop')) {
      setIsPlaying(false);
      zarAudio.stop();
    } else if (low.includes('lanjut') || low.includes('berikut')) {
      handleNext();
      setIsPlaying(true);
    } else if (low.includes('playlist')) {
      handleNext();
      notify('Playlist berikutnya aktif');
    }
  };

  const updateAppearance = (patch: Partial<AppearanceConfig>) =>
    setState((prev) => ({ ...prev, appearance: { ...prev.appearance, ...patch } }));

  const updateDynamic = (next: DynamicPlayerConfig) => {
    setState((prev) => ({ ...prev, dynamicPlayer: next }));
    if (next.enabled) setIslandHidden(false);
  };

  const isLandscape = activeScreen === 11;
  const showBottomNav = [1, 2, 5, 6, 9].includes(activeScreen);
  const showMiniPlayer = [1, 2, 5, 6, 9].includes(activeScreen);
  const progressPct = currentTrack.duration > 0 ? (currentTime / currentTrack.duration) * 100 : 0;
  const downloadedIds = state.downloads.filter((d) => d.status === 'selesai').map((d) => d.trackId);

  const renderScreen = () => {
    switch (activeScreen) {
      case 1:
        return (
          <HomeScreen
            profile={state.profile}
            tracks={tracks}
            playlists={state.playlists}
            likedIds={state.likedIds}
            audioOnly={state.saver.audioOnly}
            onPlayTrack={(t) => { playTrack(t); setActiveScreen(4); }}
            onToggleLike={toggleLike}
            onNavigate={setActiveScreen}
            onPlayMood={playMood}
          />
        );
      case 2:
        return (
          <SearchScreen
            tracks={tracks}
            audioOnly={state.saver.audioOnly}
            onPlayTrack={(t) => { playTrack(t); setActiveScreen(4); }}
            onSearchRemote={searchFreeTracks}
            onNavigate={setActiveScreen}
            onFilterMood={playMood}
          />
        );
      case 3:
        return (
          <RecognizeScreen
            tracks={tracks}
            history={state.recognitionHistory}
            onPlayTrack={(t) => { playTrack(t); setActiveScreen(4); }}
            onAddHistory={(rec: RecognitionRecord) =>
              setState((p) => ({ ...p, recognitionHistory: [rec, ...p.recognitionHistory] }))
            }
            onToggleLike={toggleLike}
            onNavigate={setActiveScreen}
          />
        );
      case 4:
        return (
          <PlayerScreen
            track={currentTrack}
            isPlaying={isPlaying}
            currentTime={currentTime}
            currentLyric={activeLyric}
            isLiked={state.likedIds.includes(currentTrack.id)}
            shuffle={shuffle}
            repeat={repeat}
            volume={volume}
            appearance={state.appearance}
            audioOnly={state.saver.audioOnly}
            onSeek={(sec) => setCurrentTime(sec)}
            onTogglePlay={togglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onToggleLike={() => toggleLike(currentTrack.id)}
            onToggleShuffle={() => setShuffle((v) => !v)}
            onToggleRepeat={() => setRepeat((v) => !v)}
            onVolumeChange={setVolume}
            onOpenAppearanceSheet={() => setAppearanceSheetOpen(true)}
            onUpdateAppearance={updateAppearance}
            onNavigate={setActiveScreen}
          />
        );
      case 5:
        return (
          <LibraryScreen
            tracks={tracks}
            playlists={state.playlists}
            likedIds={state.likedIds}
            downloadedIds={downloadedIds}
            audioOnly={state.saver.audioOnly}
            onPlayTrack={(t) => { playTrack(t); setActiveScreen(4); }}
            onCreatePlaylist={(name, mood) => {
              setState((p) => ({
                ...p,
                playlists: [
                  {
                    id: `pl-${Date.now()}`,
                    name,
                    description: 'Playlist pribadi ZarMusic.',
                    mood,
                    trackIds: [currentTrack.id],
                    gradient: ['#65ff4a', '#a855f7'],
                    isCustom: true,
                  },
                  ...p.playlists,
                ],
              }));
              notify(`Playlist "${name}" dibuat`);
            }}
            onUploadLocalFiles={handleUploadLocalFiles}
            onNavigate={setActiveScreen}
          />
        );
      case 6:
        return (
          <AiAgentScreen
            messages={state.chatMessages}
            onSendMessage={handleAgentSend}
            onExecuteAction={executeAgentAction}
            onNavigate={setActiveScreen}
          />
        );
      case 7:
        return (
          <DynamicPlayerScreen
            config={state.dynamicPlayer}
            track={currentTrack}
            isPlaying={isPlaying}
            currentTime={currentTime}
            currentLyric={activeLyric}
            isLiked={state.likedIds.includes(currentTrack.id)}
            audioOnly={state.saver.audioOnly}
            batterySaver={state.saver.batterySaver}
            onChange={updateDynamic}
            onReset={() => updateDynamic(createInitialState().dynamicPlayer)}
            onTogglePlay={togglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onToggleLike={() => toggleLike(currentTrack.id)}
            onNavigate={setActiveScreen}
          />
        );
      case 8:
        return (
          <LockScreenView
            track={currentTrack}
            isPlaying={isPlaying}
            currentTime={currentTime}
            currentLyric={activeLyric}
            appearance={state.appearance}
            audioOnly={state.saver.audioOnly}
            onSeek={(sec) => setCurrentTime(sec)}
            onTogglePlay={togglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onOpenAppearanceSheet={() => setAppearanceSheetOpen(true)}
            onUnlock={() => setActiveScreen(4)}
            onRotateLandscape={() => setActiveScreen(11)}
          />
        );
      case 9:
        return (
          <ProfileScreen
            profile={state.profile}
            dynamicEnabled={state.dynamicPlayer.enabled}
            notifications={state.settings.notifications}
            darkMode={state.settings.darkMode}
            quality={state.settings.quality}
            usedMB={state.saver.usedTodayMB}
            onUpdateProfile={(p) =>
              setState((prev) => ({ ...prev, profile: { ...prev.profile, ...p } }))
            }
            onToggleSetting={(key) =>
              setState((prev) => ({
                ...prev,
                settings: { ...prev.settings, [key]: !prev.settings[key] },
              }))
            }
            onCycleQuality={() => {
              const order = ['Opus 432 kbps', '320 kbps', '160 kbps', 'Hemat 96 kbps'] as const;
              const next = order[(order.indexOf(state.settings.quality) + 1) % order.length];
              setState((prev) => ({ ...prev, settings: { ...prev.settings, quality: next } }));
            }}
            onLogout={() =>
              setState((prev) => ({
                ...prev,
                profile: { isLoggedIn: false, name: 'Pengguna ZarMusic', email: 'pengguna@zarmusic.local', photoUrl: null },
              }))
            }
            onNavigate={setActiveScreen}
          />
        );
      case 10:
        return (
          <AppearanceScreen
            appearance={state.appearance}
            track={currentTrack}
            onUpdate={updateAppearance}
            onNavigate={setActiveScreen}
          />
        );
      case 11:
        return (
          <LockGlassCardLandscape
            track={currentTrack}
            queue={tracks}
            isPlaying={isPlaying}
            currentTime={currentTime}
            isLiked={state.likedIds.includes(currentTrack.id)}
            volume={volume}
            appearance={state.appearance}
            audioOnly={state.saver.audioOnly}
            onSeek={(sec) => setCurrentTime(sec)}
            onTogglePlay={togglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onPlayTrack={playTrack}
            onToggleLike={() => toggleLike(currentTrack.id)}
            onVolumeChange={setVolume}
            onUpdateAppearance={updateAppearance}
            onUnlock={() => setActiveScreen(4)}
            onNavigate={setActiveScreen}
          />
        );
      case 12:
        return (
          <HomeWidgetScreen
            track={currentTrack}
            isPlaying={isPlaying}
            isLiked={state.likedIds.includes(currentTrack.id)}
            currentLyric={activeLyric}
            config={state.widget}
            audioOnly={state.saver.audioOnly}
            onUpdateConfig={(c) => setState((p) => ({ ...p, widget: { ...p.widget, ...c } }))}
            onTogglePlay={togglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onToggleLike={() => toggleLike(currentTrack.id)}
            onNavigate={setActiveScreen}
          />
        );
      case 13:
        return (
          <HummingScreen
            tracks={tracks}
            history={state.recognitionHistory}
            onPlayTrack={(t) => { playTrack(t); setActiveScreen(4); }}
            onToggleLike={toggleLike}
            onAddHistory={(r) => setState((p) => ({ ...p, recognitionHistory: [r, ...p.recognitionHistory] }))}
            onNavigate={setActiveScreen}
          />
        );
      case 14:
        return (
          <LyricsTranslationScreen
            track={currentTrack}
            currentTime={currentTime}
            translateOn={state.settings.translateIdOn}
            onToggleTranslate={(v) =>
              setState((p) => ({ ...p, settings: { ...p.settings, translateIdOn: v } }))
            }
            onSeek={(sec) => setCurrentTime(sec)}
            onNavigate={setActiveScreen}
          />
        );
      case 15:
        return (
          <CarModeScreen
            track={currentTrack}
            isPlaying={isPlaying}
            bluetoothAuto={state.settings.carBluetoothAuto}
            keepAwake={state.settings.carKeepAwake}
            onTogglePlay={togglePlay}
            onPrev={handlePrev}
            onNext={handleNext}
            onVoiceCommand={handleCarVoice}
            onToggleBluetooth={(v) =>
              setState((p) => ({ ...p, settings: { ...p.settings, carBluetoothAuto: v } }))
            }
            onToggleKeepAwake={(v) =>
              setState((p) => ({ ...p, settings: { ...p.settings, carKeepAwake: v } }))
            }
            onNavigate={setActiveScreen}
          />
        );
      case 16:
        return (
          <AiDjScreen
            track={currentTrack}
            userName={state.profile.name}
            config={state.aiDj}
            isSpeaking={djSpeaking}
            onUpdate={(patch) => setState((p) => ({ ...p, aiDj: { ...p.aiDj, ...patch } }))}
            onSpeakNow={speakDj}
            onStopSpeak={stopDj}
            onNavigate={setActiveScreen}
          />
        );
      case 17:
        return (
          <KaraokeScreen
            track={currentTrack}
            currentTime={currentTime}
            scores={state.karaokeScores}
            karaokeVocalCut={karaokeVocalCut}
            onToggleVocalCut={setKaraokeVocalCut}
            onSaveScore={(score) =>
              setState((p) => ({ ...p, karaokeScores: [score, ...p.karaokeScores] }))
            }
            onNavigate={setActiveScreen}
          />
        );
      case 18:
        return (
          <SmartDownloadScreen
            tracks={tracks}
            downloads={state.downloads}
            config={state.smartDownload}
            onUpdateConfig={(patch) =>
              setState((p) => ({ ...p, smartDownload: { ...p.smartDownload, ...patch } }))
            }
            onTogglePause={(trackId) =>
              setState((p) => ({
                ...p,
                downloads: p.downloads.map((d) =>
                  d.trackId === trackId
                    ? { ...d, status: d.status === 'mengunduh' ? 'dijeda' : 'mengunduh' }
                    : d
                ),
              }))
            }
            onStartDownload={(track) =>
              setState((p) => ({
                ...p,
                downloads: [
                  {
                    trackId: track.id,
                    progress: 12,
                    status: 'mengunduh',
                    sizeMB: track.sizeMB,
                    includesLyrics: true,
                    includesCreatorPhoto: true,
                  },
                  ...p.downloads,
                ],
              }))
            }
            onRemoveDownload={(trackId) =>
              setState((p) => ({
                ...p,
                downloads: p.downloads.filter((d) => d.trackId !== trackId),
              }))
            }
            onNavigate={setActiveScreen}
          />
        );
      case 19:
        return (
          <ShareClipScreen
            track={currentTrack}
            currentLyric={activeLyric}
            onNavigate={setActiveScreen}
          />
        );
      case 20:
        return (
          <SaverModeScreen
            saver={state.saver}
            onUpdate={(patch) => setState((p) => ({ ...p, saver: { ...p.saver, ...patch } }))}
            onNavigate={setActiveScreen}
          />
        );
      case 21:
        return (
          <ScheduleScreen
            schedules={state.schedules}
            playlists={state.playlists}
            onToggleSchedule={(id) =>
              setState((p) => ({
                ...p,
                schedules: p.schedules.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
              }))
            }
            onAddSchedule={(sch: Omit<ScheduleItem, 'id'>) => {
              setState((p) => ({
                ...p,
                schedules: [{ ...sch, id: `sch-${Date.now()}` }, ...p.schedules],
              }));
              notify('Jadwal playlist ditambahkan');
            }}
            onDeleteSchedule={(id) =>
              setState((p) => ({ ...p, schedules: p.schedules.filter((s) => s.id !== id) }))
            }
            onPlayMood={playMood}
            onNavigate={setActiveScreen}
          />
        );
    }
  };

  const currentMeta = ALL_SCREENS.find((s) => s.id === activeScreen) || ALL_SCREENS[0];

  return (
    <div
      className={`min-h-screen zar-bg-ambient flex flex-col relative overflow-x-hidden ${
        state.saver.batterySaver ? 'battery-saver' : ''
      }`}
    >
      {/* Floating Dynamic Player outside phone when ON */}
      {state.dynamicPlayer.enabled && !islandHidden && activeScreen !== 7 && (
        <div className="fixed bottom-3 md:bottom-auto md:top-3 left-1/2 -translate-x-1/2 z-50">
          <DynamicIslandWidget
            track={currentTrack}
            config={state.dynamicPlayer}
            isPlaying={isPlaying}
            currentTime={currentTime}
            currentLyric={activeLyric}
            isLiked={state.likedIds.includes(currentTrack.id)}
            audioOnly={state.saver.audioOnly}
            batterySaver={state.saver.batterySaver}
            onTogglePlay={togglePlay}
            onNext={handleNext}
            onPrev={handlePrev}
            onToggleLike={() => toggleLike(currentTrack.id)}
            onOpenPlayer={() => setActiveScreen(4)}
            onHide={() => setIslandHidden(true)}
          />
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full zar-glass-neon text-xs font-semibold text-white shadow-2xl">
          {toast}
        </div>
      )}

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Top Header */}
      <header className="w-full px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4 pb-2 flex items-center justify-between gap-2 sm:gap-4 border-b border-white/10">
        <ZarWordmark size="md" showTagline />
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton compact />
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setState((p) => ({
                  ...p,
                  dynamicPlayer: { ...p.dynamicPlayer, enabled: !p.dynamicPlayer.enabled },
                }));
                setIslandHidden(false);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                state.dynamicPlayer.enabled ? 'zar-btn-neon' : 'zar-glass text-white/80'
              }`}
            >
              <Zap className="w-3.5 h-3.5" /> Dynamic {state.dynamicPlayer.enabled ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen(activeScreen === 8 ? 4 : 8)}
              className="px-3 py-1.5 rounded-full zar-glass text-xs font-semibold text-white/90 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 text-[#22d3ee]" /> Lock Screen
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen(activeScreen === 11 ? 4 : 11)}
              className="px-3 py-1.5 rounded-full zar-glass text-xs font-semibold text-white/90 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCw className="w-3.5 h-3.5 text-[#a855f7]" /> {isLandscape ? 'Tegak' : 'Kartu Kaca'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile compact 01-21 strip */}
      <div className="lg:hidden px-3 pt-2 pb-1 flex gap-1.5 overflow-x-auto zar-no-scrollbar">
        {ALL_SCREENS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveScreen(s.id)}
            className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeScreen === s.id
                ? 'zar-btn-neon'
                : 'zar-glass text-white/75'
            }`}
          >
            <span className="font-mono-num opacity-80">{s.num}</span>
            {s.shortLabel}
          </button>
        ))}
      </div>

      {/* Main 3-column Desktop Stage / Centered Phone / Edge-to-Edge Mobile */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-0 sm:px-6 lg:px-8 py-0 sm:py-4 grid grid-cols-1 lg:grid-cols-12 gap-0 sm:gap-5 items-start">
        {/* LEFT RAIL: Exact 01 - 21 Screen Navigator */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col zar-glass rounded-3xl p-3 max-h-[780px] overflow-y-auto zar-scroll">
          <div className="px-2 pb-2 mb-1.5 border-b border-white/10 flex items-center justify-between">
            <span className="font-display text-sm font-bold text-white">21 Layar ZarMusic</span>
            <span className="text-[10px] text-[#65ff4a] font-mono-num">
              {currentMeta.num}/21
            </span>
          </div>
          <div className="space-y-1">
            {ALL_SCREENS.map((s) => {
              const active = activeScreen === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveScreen(s.id)}
                  className={`w-full px-2.5 py-1.5 rounded-xl flex items-center gap-2 text-left transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#65ff4a]/22 to-[#a855f7]/22 border border-[#65ff4a]/45 text-white'
                      : 'hover:bg-white/6 text-white/70 border border-transparent'
                  }`}
                >
                  <span
                    className={`text-[10px] font-mono-num font-bold w-6 shrink-0 ${
                      active ? 'text-[#65ff4a]' : 'text-white/45'
                    }`}
                  >
                    {s.num}
                  </span>
                  <span className="text-[11px] font-semibold truncate">{s.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* CENTER: Realistic Android Liquid-Glass Device Frame (full-bleed on phones) */}
        <section
          className={`${
            isLandscape ? 'lg:col-span-9' : 'lg:col-span-6'
          } flex flex-col items-center justify-center transition-all duration-300`}
        >
          {/* Active Screen Caption */}
          <div className="hidden sm:flex mb-2.5 items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-[#65ff4a] to-[#22c55e] text-black font-mono-num font-extrabold text-[11px]">
              {currentMeta.num}
            </span>
            <span className="font-display font-bold tracking-wide text-white text-sm">
              {currentMeta.label}
            </span>
          </div>

          <div
            className={`relative transition-all duration-300 rounded-none sm:rounded-[40px] p-0 sm:p-2 sm:zar-glass-strong sm:border sm:border-white/20 sm:shadow-[0_28px_80px_rgba(0,0,0,0.8)] ${
              isLandscape
                ? 'w-full max-w-[780px] aspect-[16/9]'
                : 'w-full sm:max-w-[392px] h-[calc(100dvh-108px)] sm:h-[780px]'
            }`}
          >
            {/* Inner Phone Display */}
            <div className="w-full h-full rounded-none sm:rounded-[32px] overflow-hidden zar-bg-ambient flex flex-col relative">
              {!isLandscape && (
                <div className="hidden sm:block">
                  <PhoneStatusBar />
                </div>
              )}

              {renderScreen()}

              {showMiniPlayer && (
                <MiniPlayerBar
                  track={currentTrack}
                  isPlaying={isPlaying}
                  isLiked={state.likedIds.includes(currentTrack.id)}
                  audioOnly={state.saver.audioOnly}
                  progressPct={progressPct}
                  onOpenPlayer={() => setActiveScreen(4)}
                  onTogglePlay={togglePlay}
                  onNext={handleNext}
                  onToggleLike={() => toggleLike(currentTrack.id)}
                />
              )}

              {showBottomNav && (
                <BottomNavBar activeScreen={activeScreen} onNavigate={setActiveScreen} />
              )}

              {/* Bottom Sheet Overlay for Screen 10 (tap cover on Player / Lock Screen) */}
              {appearanceSheetOpen && (
                <div
                  className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-end"
                  onClick={() => setAppearanceSheetOpen(false)}
                >
                  <div
                    className="w-full max-h-[82%] overflow-y-auto zar-scroll zar-glass-strong rounded-t-3xl p-4 border-t border-white/20 zar-sheet-up"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="font-display text-sm font-bold text-white">
                          Tampilan Pemutar & Foto Pencipta
                        </div>
                        <div className="text-[10px] text-white/55">
                          Lagu tetap jalan tanpa berhenti
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAppearanceSheetOpen(false)}
                        className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
                        aria-label="Tutup panel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <AppearancePanelContent
                      appearance={state.appearance}
                      track={currentTrack}
                      onUpdate={updateAppearance}
                      onOpenLandscape={() => {
                        setAppearanceSheetOpen(false);
                        setActiveScreen(11);
                      }}
                      onClose={() => setAppearanceSheetOpen(false)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT PANEL: Clean Quick Audio & Feature Controls (Desktop portrait only) */}
        {!isLandscape && (
          <aside className="hidden lg:flex lg:col-span-3 flex-col gap-3">
            {/* Active Song Card */}
            <div className="zar-glass rounded-3xl p-4 space-y-3">
              <div className="flex items-center gap-3">
                <TrackCover
                  track={currentTrack}
                  useCreator={state.appearance.cardBackground === 'pencipta'}
                  customPhotoUrl={state.appearance.cardBackground === 'sendiri' ? state.appearance.customPhotoUrl : null}
                  audioOnly={state.saver.audioOnly}
                  className="w-14 h-14 rounded-2xl shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-[#65ff4a]">
                    {isPlaying ? 'Sedang Diputar' : 'Siap Diputar'}
                  </div>
                  <div className="font-display text-sm font-bold text-white truncate">
                    {currentTrack.title}
                  </div>
                  <div className="text-xs text-white/60 truncate">{currentTrack.artist}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-white/70">
                <Volume2 className="w-3.5 h-3.5 text-[#65ff4a] shrink-0" />
                <span>Equalizer Bass</span>
                <span className="ml-auto font-mono-num text-[#65ff4a]">
                  +{state.settings.bassBoost} dB
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={state.settings.bassBoost}
                onChange={(e) =>
                  setState((p) => ({
                    ...p,
                    settings: { ...p.settings, bassBoost: Number(e.target.value) },
                  }))
                }
                className="w-full zar-range"
              />
            </div>

            {/* Quick Controls */}
            <div className="zar-glass rounded-3xl p-4 space-y-3 text-xs">
              <div className="font-display text-sm font-bold text-white">Kontrol Cepat</div>

              <div className="flex items-center justify-between">
                <span className="text-white/85 flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-[#65ff4a]" /> Dynamic Player
                </span>
                <ToggleSwitch
                  checked={state.dynamicPlayer.enabled}
                  onChange={(v) => {
                    setState((p) => ({ ...p, dynamicPlayer: { ...p.dynamicPlayer, enabled: v } }));
                    if (v) setIslandHidden(false);
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-white/85 flex items-center gap-2">
                  <BatteryCharging className="w-3.5 h-3.5 text-[#22d3ee]" /> Mode Hemat
                </span>
                <ToggleSwitch
                  checked={state.saver.batterySaver}
                  onChange={(v) =>
                    setState((p) => ({ ...p, saver: { ...p.saver, batterySaver: v } }))
                  }
                />
              </div>

              <button
                type="button"
                onClick={djSpeaking ? stopDj : speakDj}
                className="w-full py-2 rounded-full zar-btn-purple font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5" /> {djSpeaking ? 'Hentikan AI DJ' : 'AI DJ Bicara Sekarang'}
              </button>

              <input
                ref={desktopFileRef}
                type="file"
                accept="audio/*"
                multiple
                onChange={(e) => handleUploadLocalFiles(e.target.files)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => desktopFileRef.current?.click()}
                className="w-full py-2 rounded-full zar-glass text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:border-[#65ff4a]/40"
              >
                <Upload className="w-3.5 h-3.5 text-[#65ff4a]" /> Upload MP3 Lokal
              </button>
            </div>
          </aside>
        )}
      </main>
    </div>
  );
}
