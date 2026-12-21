import { MoodId, PersistedState, Playlist, ScheduleItem, Track } from '../types/zar';

export const MOODS: { id: MoodId; label: string; desc: string; gradient: string; accent: string }[] = [
  { id: 'Galau', label: 'Galau', desc: 'Lagu sendu malam', gradient: 'from-[#4c1d95] via-[#6d28d9] to-[#1e1b4b]', accent: '#a855f7' },
  { id: 'Semangat', label: 'Semangat', desc: 'Energi pagi hari', gradient: 'from-[#14532d] via-[#22c55e] to-[#064e3b]', accent: '#65ff4a' },
  { id: 'Santai', label: 'Santai', desc: 'Akustik & lo-fi', gradient: 'from-[#0e7490] via-[#06b6d4] to-[#1e293b]', accent: '#22d3ee' },
  { id: 'Fokus', label: 'Fokus', desc: 'Kerja & belajar', gradient: 'from-[#1e3a8a] via-[#4f46e5] to-[#0f172a]', accent: '#818cf8' },
  { id: 'Romantis', label: 'Romantis', desc: 'Hangat & manis', gradient: 'from-[#831843] via-[#db2777] to-[#3b0764]', accent: '#f472b6' },
  { id: 'Workout', label: 'Workout', desc: 'Beat cepat gym', gradient: 'from-[#7c2d12] via-[#ea580c] to-[#1c1917]', accent: '#fb923c' },
  { id: 'Tidur', label: 'Tidur', desc: 'Tenang & lembut', gradient: 'from-[#1e1b4b] via-[#312e81] to-[#020617]', accent: '#a5b4fc' },
];

export const GENRES = ['Pop', 'Indie', 'Akustik', 'Lo-Fi', 'R&B', 'Elektronik', 'Dangdut Modern', 'Klasik'];

/**
 * Generates crisp inline SVG artwork so covers and creator portraits
 * are always sharp, offline-ready, and zero broken external URLs.
 */
export function makeArtDataUri(
  title: string,
  subtitle: string,
  c1: string,
  c2: string,
  dark: string,
  variant: 'cover' | 'creator' = 'cover'
): string {
  const safeTitle = title.replace(/[<>&"]/g, '');
  const safeSub = subtitle.replace(/[<>&"]/g, '');
  const svg =
    variant === 'creator'
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}" stop-opacity="0.9"/>
      <stop offset="52%" stop-color="${c2}" stop-opacity="0.78"/>
      <stop offset="100%" stop-color="${dark}"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="34%" r="48%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.45"/>
      <stop offset="50%" stop-color="${c1}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="transparent"/>
    </radialGradient>
  </defs>
  <rect width="400" height="500" fill="url(#g)"/>
  <rect width="400" height="500" fill="url(#halo)"/>
  <circle cx="200" cy="182" r="96" fill="${dark}" fill-opacity="0.52"/>
  <circle cx="200" cy="176" r="56" fill="#0b0d14" fill-opacity="0.9"/>
  <path d="M98 440 C104 316 148 262 200 262 C252 262 296 316 302 440 Z" fill="#0b0d14" fill-opacity="0.9"/>
  <path d="M98 440 C104 316 148 262 200 262 C252 262 296 316 302 440" fill="none" stroke="${c1}" stroke-width="3" stroke-opacity="0.75"/>
  <circle cx="200" cy="176" r="62" fill="none" stroke="${c2}" stroke-width="2.5" stroke-opacity="0.65"/>
  <rect x="0" y="390" width="400" height="110" fill="url(#g)" fill-opacity="0.0"/>
  <rect x="0" y="360" width="400" height="140" fill="${dark}" fill-opacity="0.45"/>
  <text x="200" y="458" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="24" fill="#ffffff">${safeSub}</text>
  <text x="200" y="482" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#e2e8f0" fill-opacity="0.8">Kreator • ${safeTitle}</text>
</svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${dark}"/>
      <stop offset="48%" stop-color="${c2}"/>
      <stop offset="100%" stop-color="${c1}"/>
    </linearGradient>
    <radialGradient id="sun" cx="65%" cy="32%" r="40%">
      <stop offset="0%" stop-color="#fff6d6" stop-opacity="0.88"/>
      <stop offset="45%" stop-color="${c1}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="transparent"/>
    </radialGradient>
  </defs>
  <rect width="400" height="400" fill="url(#bg)"/>
  <circle cx="260" cy="128" r="145" fill="url(#sun)"/>
  <path d="M0 290 Q90 230 185 275 T400 248 L400 400 L0 400 Z" fill="${dark}" fill-opacity="0.58"/>
  <path d="M0 328 Q130 288 260 322 T400 296 L400 400 L0 400 Z" fill="#05060b" fill-opacity="0.72"/>
  <g stroke="#ffffff" stroke-opacity="0.26" stroke-width="2" fill="none">
    <path d="M36 196 Q76 150 116 196 T196 196 T276 196 T356 196"/>
    <path d="M24 218 Q64 182 104 218 T184 218 T264 218 T364 218"/>
  </g>
  <text x="28" y="346" font-family="sans-serif" font-weight="800" font-size="28" fill="#ffffff">${safeTitle.slice(0, 18)}</text>
  <text x="28" y="372" font-family="sans-serif" font-weight="500" font-size="16" fill="#e2e8f0" fill-opacity="0.9">${safeSub.slice(0, 24)}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_TRACKS: Track[] = [
  {
    id: 'zar-1',
    title: 'Senja di Ujung Jalan',
    artist: 'Ardi Pratama',
    album: 'Jejak Malam',
    duration: 214,
    mood: 'Galau',
    genre: 'Indie',
    source: 'ZarSynth',
    palette: ['#f59e0b', '#9333ea', '#120826'],
    coverUrl: makeArtDataUri('Senja di Ujung Jalan', 'Ardi Pratama', '#f59e0b', '#9333ea', '#120826', 'cover'),
    creatorPhotoUrl: makeArtDataUri('Senja di Ujung Jalan', 'Ardi Pratama', '#fbbf24', '#a855f7', '#1a0c2e', 'creator'),
    quality: 'Opus 432 kbps',
    sizeMB: 3.41,
    language: 'ID',
    synthKey: 220,
    playCount: 42,
    lyrics: [
      { time: 0, text: 'Lampu jalan mulai redup perlahan', idText: 'Street lights slowly fade into the dusk' },
      { time: 6, text: 'Ku membawamu dalam setiap doa', idText: 'I carry you inside every quiet prayer' },
      { time: 13, text: 'Sayang, sampai jumpa lagi nanti', idText: 'My dear, until we meet again someday' },
      { time: 20, text: 'Langkah kita terpisah oleh waktu', idText: 'Our footsteps parted gently by the time' },
      { time: 27, text: 'Namun nada ini tetap mengingatmu', idText: 'Yet this melody remembers who you are' },
      { time: 35, text: 'Biarkan hujan menghapus semua luka', idText: 'Let the falling rain wash every scar away' },
      { time: 43, text: 'Hati-hati di jalan pulangmu', idText: 'Take care along the road that leads you home' },
      { time: 51, text: 'Suara malam menyapa dengan hangat', idText: 'The voice of night greets softly with its warmth' },
      { time: 60, text: 'Kita akan bertemu di musim berbeda', idText: 'We will cross our paths in a brighter season' },
    ],
  },
  {
    id: 'zar-2',
    title: 'Pelangi Setelah Hujan',
    artist: 'Nadia Kirana',
    album: 'Cahaya Baru',
    duration: 198,
    mood: 'Semangat',
    genre: 'Pop',
    source: 'ZarSynth',
    palette: ['#65ff4a', '#0ea5e9', '#051e16'],
    coverUrl: makeArtDataUri('Pelangi Hujan', 'Nadia Kirana', '#65ff4a', '#0ea5e9', '#051e16', 'cover'),
    creatorPhotoUrl: makeArtDataUri('Pelangi Hujan', 'Nadia Kirana', '#65ff4a', '#22d3ee', '#07221b', 'creator'),
    quality: '320 kbps',
    sizeMB: 4.22,
    language: 'ID',
    synthKey: 261.63,
    playCount: 31,
    lyrics: [
      { time: 0, text: 'Buka jendela sambut pagi cerah', idText: 'Open up the window greet the bright new morning' },
      { time: 6, text: 'Awan kelabu pergi membawa resah', idText: 'Grey clouds drift away carrying our worries' },
      { time: 13, text: 'Langit tersenyum penuh warna neon', idText: 'The sky smiles wide in vibrant neon colors' },
      { time: 20, text: 'Berlari bebas mengejar semua mimpi', idText: 'Running free to chase each dream ahead' },
      { time: 27, text: 'Tak ada batas saat hati percaya', idText: 'No limits remain when your heart believes' },
      { time: 35, text: 'Pelangi indah hadir setelah hujan', idText: 'A vivid rainbow shines after the rain' },
    ],
  },
  {
    id: 'zar-3',
    title: 'Midnight Neon Drive',
    artist: 'Kira Sol',
    album: 'Afterglow City',
    duration: 226,
    mood: 'Fokus',
    genre: 'Lo-Fi',
    source: 'ZarSynth',
    palette: ['#22d3ee', '#a855f7', '#080a1c'],
    coverUrl: makeArtDataUri('Midnight Neon Drive', 'Kira Sol', '#22d3ee', '#a855f7', '#080a1c', 'cover'),
    creatorPhotoUrl: makeArtDataUri('Midnight Neon Drive', 'Kira Sol', '#38bdf8', '#c084fc', '#0d0c24', 'creator'),
    quality: 'Opus 432 kbps',
    sizeMB: 3.88,
    language: 'EN',
    synthKey: 196,
    playCount: 28,
    lyrics: [
      { time: 0, text: 'City lights are glowing on the glass', idText: 'Lampu kota bersinar di atas kaca' },
      { time: 7, text: 'Chasing quiet echoes through the night', idText: 'Mengejar gema tenang di sepanjang malam' },
      { time: 14, text: 'Every heart is drifting like a star', idText: 'Setiap hati melayang seperti bintang' },
      { time: 22, text: 'Hold the rhythm close until the dawn', idText: 'Pegang irama erat hingga fajar tiba' },
      { time: 30, text: 'Nothing stops the music when we breathe', idText: 'Tak ada yang menghentikan musik saat kita bernapas' },
      { time: 38, text: 'Neon rivers shimmer in the rain', idText: 'Sungai neon berkilau di tengah hujan' },
    ],
  },
  {
    id: 'zar-4',
    title: 'Monokrom Kenangan',
    artist: 'Raka Mahendra',
    album: 'Ruang Hening',
    duration: 205,
    mood: 'Santai',
    genre: 'Akustik',
    source: 'ZarSynth',
    palette: ['#a855f7', '#34d399', '#100c1f'],
    coverUrl: makeArtDataUri('Monokrom Kenangan', 'Raka Mahendra', '#a855f7', '#34d399', '#100c1f', 'cover'),
    creatorPhotoUrl: makeArtDataUri('Monokrom Kenangan', 'Raka Mahendra', '#c084fc', '#4ade80', '#120e24', 'creator'),
    quality: '320 kbps',
    sizeMB: 3.22,
    language: 'ID',
    synthKey: 246.94,
    playCount: 25,
    lyrics: [
      { time: 0, text: 'Di sudut kafe kopi mulai dingin', idText: 'In the café corner the coffee turns cool' },
      { time: 7, text: 'Foto lama kembali terasa hidup', idText: 'An old photograph feels alive once more' },
      { time: 14, text: 'Kita tertawa tanpa beban waktu', idText: 'We laughed together free from heavy hours' },
      { time: 21, text: 'Simpan cerita dalam nada akustik', idText: 'Keep every story inside acoustic chords' },
      { time: 29, text: 'Tenang bernapas menikmati hari ini', idText: 'Breathe softly now and savor this quiet day' },
    ],
  },
  {
    id: 'zar-5',
    title: 'Cahaya di Dadamu',
    artist: 'Laras Ayuning',
    album: 'Rasa',
    duration: 192,
    mood: 'Romantis',
    genre: 'R&B',
    source: 'ZarSynth',
    palette: ['#f472b6', '#8b5cf6', '#1e0820'],
    coverUrl: makeArtDataUri('Cahaya di Dadamu', 'Laras Ayuning', '#f472b6', '#8b5cf6', '#1e0820', 'cover'),
    creatorPhotoUrl: makeArtDataUri('Cahaya di Dadamu', 'Laras Ayuning', '#fb7185', '#a855f7', '#240928', 'creator'),
    quality: 'Opus 432 kbps',
    sizeMB: 3.65,
    language: 'ID',
    synthKey: 293.66,
    playCount: 19,
    lyrics: [
      { time: 0, text: 'Tatap matamu menenangkan dunia', idText: 'Your gentle gaze brings calm to all my world' },
      { time: 7, text: 'Genggam tanganku melewati malam', idText: 'Hold my hand tightly through the quiet night' },
      { time: 14, text: 'Cahaya hangat tumbuh di dadamu', idText: 'A tender warmth blooms softly in your heart' },
      { time: 21, text: 'Setiap detik bersamamu berarti', idText: 'Every single second with you means so much' },
    ],
  },
  {
    id: 'zar-6',
    title: 'Pulse Overdrive',
    artist: 'Zeno Beat',
    album: 'Neon Runner',
    duration: 184,
    mood: 'Workout',
    genre: 'Elektronik',
    source: 'ZarSynth',
    palette: ['#fb923c', '#65ff4a', '#1c1008'],
    coverUrl: makeArtDataUri('Pulse Overdrive', 'Zeno Beat', '#fb923c', '#65ff4a', '#1c1008', 'cover'),
    creatorPhotoUrl: makeArtDataUri('Pulse Overdrive', 'Zeno Beat', '#fb923c', '#4ade80', '#241309', 'creator'),
    quality: '320 kbps',
    sizeMB: 4.1,
    language: 'EN',
    synthKey: 164.81,
    playCount: 16,
    lyrics: [
      { time: 0, text: 'Turn up the bass and feel the floor ignite', idText: 'Naikkan bass dan rasakan lantai menyala' },
      { time: 6, text: 'Run through the dark until you reach the light', idText: 'Berlari menembus gelap hingga cahaya' },
      { time: 12, text: 'Heartbeat rising faster with the beat', idText: 'Detak jantung makin cepat ikut irama' },
      { time: 19, text: 'Never slow down stay strong on your feet', idText: 'Jangan melambat tetap kuat melangkah' },
    ],
  },
  {
    id: 'zar-7',
    title: 'Lullaby Bintang',
    artist: 'Sora Tenang',
    album: 'Hening 02:00',
    duration: 240,
    mood: 'Tidur',
    genre: 'Klasik',
    source: 'ZarSynth',
    palette: ['#818cf8', '#22d3ee', '#040617'],
    coverUrl: makeArtDataUri('Lullaby Bintang', 'Sora Tenang', '#818cf8', '#22d3ee', '#040617', 'cover'),
    creatorPhotoUrl: makeArtDataUri('Lullaby Bintang', 'Sora Tenang', '#a5b4fc', '#38bdf8', '#060a24', 'creator'),
    quality: '160 kbps',
    sizeMB: 2.85,
    language: 'ID',
    synthKey: 174.61,
    playCount: 22,
    lyrics: [
      { time: 0, text: 'Tutup matamu malam telah tiba', idText: 'Close both your eyes the quiet night is here' },
      { time: 8, text: 'Bintang menjaga mimpimu di sana', idText: 'Stars keep a gentle watch upon your dreams' },
      { time: 16, text: 'Angin berbisik lembut di jendela', idText: 'Soft breezes whisper past the window pane' },
      { time: 24, text: 'Tidurlah tenang sampai pagi datang', idText: 'Sleep peacefully until the morning glows' },
    ],
  },
];

export const INITIAL_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-chart',
    name: 'Top Chart Indonesia',
    description: 'Lagu pilihan paling sering diputar minggu ini.',
    mood: 'Semangat',
    trackIds: ['zar-1', 'zar-2', 'zar-4', 'zar-5'],
    gradient: ['#65ff4a', '#a855f7'],
  },
  {
    id: 'pl-galau',
    name: 'Malam Galau Tenang',
    description: 'Teman hening menjelang tidur dan refleksi.',
    mood: 'Galau',
    trackIds: ['zar-1', 'zar-4', 'zar-7'],
    gradient: ['#7c3aed', '#0ea5e9'],
  },
  {
    id: 'pl-pagi',
    name: 'Semangat Pagi',
    description: 'Energi positif sebelum mulai aktivitas.',
    mood: 'Semangat',
    trackIds: ['zar-2', 'zar-6', 'zar-3'],
    gradient: ['#22c55e', '#fb923c'],
  },
  {
    id: 'pl-fokus',
    name: 'Fokus & Santai',
    description: 'Lo-fi dan akustik tanpa vokal berat.',
    mood: 'Fokus',
    trackIds: ['zar-3', 'zar-4', 'zar-7'],
    gradient: ['#22d3ee', '#6366f1'],
  },
];

export const INITIAL_SCHEDULES: ScheduleItem[] = [
  {
    id: 'sch-pagi',
    label: 'Semangat Pagi',
    startTime: '07:00',
    endTime: '09:00',
    days: 'Sen–Jum',
    mood: 'Semangat',
    playlistId: 'pl-pagi',
    enabled: true,
    allowInterrupt: false,
  },
  {
    id: 'sch-fokus',
    label: 'Fokus Kerja & Belajar',
    startTime: '13:00',
    endTime: '16:00',
    days: 'Sen–Sab',
    mood: 'Fokus',
    playlistId: 'pl-fokus',
    enabled: true,
    allowInterrupt: false,
  },
  {
    id: 'sch-malam',
    label: 'Malam Galau / Tidur',
    startTime: '21:00',
    endTime: '23:30',
    days: 'Setiap Hari',
    mood: 'Tidur',
    playlistId: 'pl-galau',
    enabled: true,
    allowInterrupt: false,
  },
];

export function createInitialState(): PersistedState {
  return {
    profile: {
      isLoggedIn: false,
      name: 'Pengguna ZarMusic',
      email: 'pengguna@zarmusic.local',
      photoUrl: null,
    },
    likedIds: ['zar-1', 'zar-2', 'zar-5'],
    recentIds: ['zar-1', 'zar-2', 'zar-3'],
    playlists: INITIAL_PLAYLISTS,
    dynamicPlayer: {
      enabled: true,
      size: 'sedang',
      scale: 1,
      ratio: 56,
      tilt: 0,
      roundness: 28,
      effectGlass: true,
      effectNeon: true,
      effectShadow: true,
      effectStrength: 75,
      animation: 'gelombang',
      animationSpeed: 1,
      positionPreset: 'atas',
      posX: 0.5,
      posY: 0.02,
    },
    appearance: {
      layout: 'tegak',
      backdropMode: 'kabut',
      wordOnCover: false,
      showCurrentLine: true,
      cardBackground: 'pencipta',
      customPhotoUrl: null,
      depthEffect: true,
      depthProgress: 100,
      motion3D: true,
      audioVideoMode: 'audio',
    },
    widget: {
      size: 'sedang',
      themeFollowsSong: true,
      showLyrics: true,
    },
    aiDj: {
      enabled: true,
      autoPlay: true,
      voice: 'pria',
      style: 'santai',
      frequency: 'tiap-lagu',
      speed: 1,
    },
    karaokeScores: [
      {
        id: 'ks-1',
        trackId: 'zar-1',
        title: 'Senja di Ujung Jalan',
        artist: 'Ardi Pratama',
        total: 92,
        pitch: 94,
        rhythm: 90,
        pronunciation: 93,
        createdAt: 'Hari ini, 19:20',
      },
    ],
    downloads: [
      { trackId: 'zar-1', progress: 100, status: 'selesai', sizeMB: 3.41, includesLyrics: true, includesCreatorPhoto: true },
      { trackId: 'zar-2', progress: 65, status: 'mengunduh', sizeMB: 4.22, includesLyrics: true, includesCreatorPhoto: true },
      { trackId: 'zar-4', progress: 100, status: 'selesai', sizeMB: 3.22, includesLyrics: true, includesCreatorPhoto: true },
    ],
    smartDownload: {
      wifiOnly: true,
      autoFavorites: true,
      maxStorageGB: 8,
      quality: 'Otomatis',
    },
    saver: {
      dataSaver: false,
      batterySaver: false,
      audioOnly: false,
      usedTodayMB: 128,
      savedTodayMB: 320,
    },
    schedules: INITIAL_SCHEDULES,
    recognitionHistory: [
      {
        id: 'rec-1',
        mode: 'kenali',
        trackId: 'zar-1',
        title: 'Senja di Ujung Jalan',
        artist: 'Ardi Pratama',
        confidence: 96,
        timestamp: '10 menit lalu',
      },
    ],
    chatMessages: [
      {
        id: 'msg-0',
        role: 'agent',
        text: 'Halo! Saya AI Agen ZarMusic (Gratis • Tanpa Iklan • Tanpa API Key). Saya bisa membuatkan playlist, mencari lirik, memperbaiki kendala pemutaran, atau mengubah pengaturan aplikasi secara langsung.',
        time: '21:46',
      },
    ],
    settings: {
      notifications: true,
      darkMode: true,
      quality: 'Opus 432 kbps',
      bassBoost: 4,
      sleepTimerMin: 0,
      carBluetoothAuto: true,
      carKeepAwake: true,
      translateIdOn: true,
    },
  };
}
