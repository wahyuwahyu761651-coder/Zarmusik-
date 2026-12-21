export type ScreenId =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21;

export interface ScreenMeta {
  id: ScreenId;
  num: string;
  label: string;
  shortLabel: string;
}

export const ALL_SCREENS: ScreenMeta[] = [
  { id: 1, num: '01', label: 'BERANDA', shortLabel: 'Beranda' },
  { id: 2, num: '02', label: 'CARI', shortLabel: 'Cari' },
  { id: 3, num: '03', label: 'KENALI LAGU', shortLabel: 'Kenali' },
  { id: 4, num: '04', label: 'PLAYER', shortLabel: 'Player' },
  { id: 5, num: '05', label: 'PERPUSTAKAAN', shortLabel: 'Pustaka' },
  { id: 6, num: '06', label: 'AI AGEN', shortLabel: 'AI Agen' },
  { id: 7, num: '07', label: 'DYNAMIC PLAYER', shortLabel: 'Dynamic' },
  { id: 8, num: '08', label: 'LOCK SCREEN', shortLabel: 'Lock' },
  { id: 9, num: '09', label: 'PROFIL', shortLabel: 'Profil' },
  { id: 10, num: '10', label: 'TAMPILAN LOCK SCREEN', shortLabel: 'Tampilan' },
  { id: 11, num: '11', label: 'LOCK KARTU KACA', shortLabel: 'Kartu Kaca' },
  { id: 12, num: '12', label: 'WIDGET LAYAR UTAMA', shortLabel: 'Widget' },
  { id: 13, num: '13', label: 'CARI DARI SENANDUNG', shortLabel: 'Senandung' },
  { id: 14, num: '14', label: 'LIRIK TERJEMAHAN', shortLabel: 'Terjemahan' },
  { id: 15, num: '15', label: 'MODE MOBIL', shortLabel: 'Mobil' },
  { id: 16, num: '16', label: 'AI DJ NGOMONG', shortLabel: 'AI DJ' },
  { id: 17, num: '17', label: 'KARAOKE DINILAI', shortLabel: 'Karaoke' },
  { id: 18, num: '18', label: 'DOWNLOAD PINTAR', shortLabel: 'Download' },
  { id: 19, num: '19', label: 'BAGIKAN POTONGAN LAGU', shortLabel: 'Potong' },
  { id: 20, num: '20', label: 'MODE HEMAT', shortLabel: 'Hemat' },
  { id: 21, num: '21', label: 'JADWAL PLAYLIST', shortLabel: 'Jadwal' },
];

export type MusicSource = 'ZarSynth' | 'Audius' | 'Internet Archive' | 'MP3 Lokal';

export type MoodId = 'Galau' | 'Semangat' | 'Santai' | 'Fokus' | 'Romantis' | 'Workout' | 'Tidur';

export interface LyricLine {
  time: number; // seconds
  text: string;
  idText?: string; // Indonesian translation
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // seconds
  mood: MoodId;
  genre: string;
  source: MusicSource;
  streamUrl?: string;
  coverUrl?: string;
  creatorPhotoUrl?: string;
  palette: [string, string, string]; // primary, secondary, dark base
  quality: string;
  sizeMB: number;
  language: 'ID' | 'EN';
  synthKey?: number; // base frequency for ambient fallback engine
  lyrics: LyricLine[];
  isLocal?: boolean;
  playCount?: number;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  mood: MoodId;
  trackIds: string[];
  gradient: [string, string];
  isCustom?: boolean;
}

export interface UserProfile {
  isLoggedIn: boolean;
  name: string;
  email: string;
  photoUrl: string | null;
}

export type DynamicPositionPreset = 'bebas' | 'atas' | 'tengah' | 'bawah' | 'kiri' | 'kanan';

export interface DynamicPlayerConfig {
  enabled: boolean;
  size: 'kecil' | 'sedang' | 'besar';
  scale: number; // 0.8 - 1.25
  ratio: number; // 0 - 100 (narrow to wide)
  tilt: number; // -15 to 15 deg
  roundness: number; // 8 to 36 px
  effectGlass: boolean;
  effectNeon: boolean;
  effectShadow: boolean;
  effectStrength: number; // 0 - 100
  animation: 'gelombang' | 'denyut' | 'putar' | 'mati';
  animationSpeed: number; // 0.5 - 2
  positionPreset: DynamicPositionPreset;
  posX: number; // 0..1 normalized horizontal anchor
  posY: number; // 0..1 normalized vertical anchor
}

export type PlayerLayoutMode = 'tegak' | 'klasik' | 'kartu-kaca';
export type LockCardBackground = 'sampul' | 'pencipta' | 'sendiri';

export interface AppearanceConfig {
  layout: PlayerLayoutMode;
  backdropMode: 'kabut' | 'polos';
  wordOnCover: boolean;
  showCurrentLine: boolean;
  cardBackground: LockCardBackground;
  customPhotoUrl: string | null;
  depthEffect: boolean;
  depthProgress: number; // 0 - 100
  motion3D: boolean;
  audioVideoMode: 'audio' | 'video';
}

export interface WidgetConfig {
  size: 'kecil' | 'sedang' | 'besar';
  themeFollowsSong: boolean;
  showLyrics: boolean;
}

export interface AiDjConfig {
  enabled: boolean;
  autoPlay: boolean;
  voice: 'pria' | 'wanita';
  style: 'santai' | 'semangat';
  frequency: 'tiap-lagu' | 'sesekali';
  speed: number; // 0.85 - 1.2
}

export interface KaraokeScore {
  id: string;
  trackId: string;
  title: string;
  artist: string;
  total: number;
  pitch: number;
  rhythm: number;
  pronunciation: number;
  createdAt: string;
}

export interface DownloadItem {
  trackId: string;
  progress: number; // 0 - 100
  status: 'selesai' | 'mengunduh' | 'dijeda' | 'antre';
  sizeMB: number;
  includesLyrics: boolean;
  includesCreatorPhoto: boolean;
}

export interface SmartDownloadConfig {
  wifiOnly: boolean;
  autoFavorites: boolean;
  maxStorageGB: number;
  quality: 'Otomatis' | '320 kbps' | '160 kbps' | '96 kbps';
}

export interface SaverConfig {
  dataSaver: boolean;
  batterySaver: boolean;
  audioOnly: boolean;
  usedTodayMB: number;
  savedTodayMB: number;
}

export interface ScheduleItem {
  id: string;
  label: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  days: string;
  mood: MoodId;
  playlistId: string;
  enabled: boolean;
  allowInterrupt: boolean;
}

export interface RecognitionRecord {
  id: string;
  mode: 'kenali' | 'senandung';
  trackId: string;
  title: string;
  artist: string;
  confidence: number;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  time: string;
  actionLabel?: string;
  actionType?: 'play-mood' | 'open-screen' | 'toggle-dynamic' | 'toggle-saver' | 'create-playlist';
  actionPayload?: string;
}

export interface AppSettings {
  notifications: boolean;
  darkMode: boolean;
  quality: 'Opus 432 kbps' | '320 kbps' | '160 kbps' | 'Hemat 96 kbps';
  bassBoost: number; // 0 - 10
  sleepTimerMin: number; // 0 = off
  carBluetoothAuto: boolean;
  carKeepAwake: boolean;
  translateIdOn: boolean;
}

export interface PersistedState {
  profile: UserProfile;
  likedIds: string[];
  recentIds: string[];
  playlists: Playlist[];
  dynamicPlayer: DynamicPlayerConfig;
  appearance: AppearanceConfig;
  widget: WidgetConfig;
  aiDj: AiDjConfig;
  karaokeScores: KaraokeScore[];
  downloads: DownloadItem[];
  smartDownload: SmartDownloadConfig;
  saver: SaverConfig;
  schedules: ScheduleItem[];
  recognitionHistory: RecognitionRecord[];
  chatMessages: ChatMessage[];
  settings: AppSettings;
}
