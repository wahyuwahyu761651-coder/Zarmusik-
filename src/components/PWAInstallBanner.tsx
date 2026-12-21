import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { ZarLogoIcon } from './ZarLogo';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`flex items-center justify-center gap-1.5 rounded-full zar-btn-neon font-bold cursor-pointer whitespace-nowrap shrink-0 transition active:scale-95 ${
          compact ? 'px-3 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'
        }`}
      >
        <Download className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        <span>Install Aplikasi</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm zar-glass-strong rounded-3xl p-5 space-y-3.5 border border-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <ZarLogoIcon size={40} />
                <div>
                  <h3 className="font-display text-base font-bold text-white">Install ZarMusic</h3>
                  <p className="text-[11px] text-[#65ff4a]">Tampil seperti aplikasi native</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 cursor-pointer"
                aria-label="Tutup panduan"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="zar-glass rounded-2xl p-3 text-xs text-white/85 space-y-1.5 leading-relaxed">
                <p className="font-semibold text-white">iPhone / iPad (Safari):</p>
                <p>1. Ketuk tombol <strong>Bagikan (Share)</strong> di bagian bawah browser.</p>
                <p>2. Pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.</p>
                <p>3. Ketuk <strong>Tambah</strong> — ikon ZarMusic langsung muncul di layar utama.</p>
              </div>
            ) : (
              <div className="zar-glass rounded-2xl p-3 text-xs text-white/85 space-y-1.5 leading-relaxed">
                <p className="font-semibold text-white flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#65ff4a]" /> Android / Desktop (Chrome / Edge):
                </p>
                <p>1. Buka menu titik tiga (<strong>⋮</strong>) di pojok kanan atas browser.</p>
                <p>2. Pilih <strong>Install aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.</p>
                <p>3. ZarMusic berjalan layar penuh, mendukung mode offline, dan tanpa iklan.</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-full zar-btn-neon text-xs font-bold cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed top-3 right-3 z-[65] px-3 py-1.5 rounded-full bg-amber-500/95 text-black text-[11px] font-bold flex items-center gap-1.5 shadow-xl">
      <WifiOff className="w-3.5 h-3.5" />
      <span>Mode Offline — Data Lokal Aktif</span>
    </div>
  );
};
