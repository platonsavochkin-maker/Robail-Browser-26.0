import React, { useState, useEffect } from 'react';
import {
  Plus,
  X,
  ExternalLink,
  Volume2,
  VolumeX,
  Settings,
  Trash2,
  RotateCcw,
  Check,
  Flame,
  Zap,
  Globe,
  Sparkles,
} from 'lucide-react';

export interface PinnedSite {
  id: string;
  title: string;
  url: string;
  icon?: string;
  color?: string;
  isDefault?: boolean;
}

interface GXSidebarProps {
  onNavigate: (url: string) => void;
  accentColor?: string;
  onOpenStore?: () => void;
  onOpenCleaner?: () => void;
  onOpenArcade?: () => void;
  onOpenSettings?: () => void;
}

// Built-in SVG Icons matching the Opera GX screenshot faithfully
export const GXControlIcon = ({ color = '#ff003c', className = 'w-5 h-5' }: { color?: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {/* Speedometer gauge arc */}
    <path d="M4.5 15.5 A 8 8 0 1 1 19.5 15.5" />
    {/* Center needle */}
    <line x1="12" y1="12" x2="16" y2="8" strokeWidth="2" />
    <circle cx="12" cy="12" r="1.5" fill={color} />
  </svg>
);

export const GXCleanerIcon = ({ color = '#ff003c', className = 'w-5 h-5' }: { color?: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {/* Broom handle */}
    <line x1="12" y1="3" x2="12" y2="8" strokeWidth="2" />
    {/* Broom top block */}
    <path d="M9 8 H15 V11 H9 Z" />
    {/* Angled bristles */}
    <path d="M8 11 L6 18 C6 19 7 20 8.5 20 H15.5 C17 20 18 19 18 18 L16 11 Z" />
    <line x1="8" y1="17" x2="16" y2="17" strokeWidth="1.2" strokeDasharray="1 1.5" />
    {/* Dust speck */}
    <circle cx="19.5" cy="19.5" r="1" fill={color} stroke="none" />
  </svg>
);

export const GXCornerIcon = ({ color = '#ff003c', className = 'w-5 h-5' }: { color?: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {/* Monitor Frame */}
    <rect x="3" y="4" width="18" height="12" rx="2.5" />
    {/* Stand */}
    <line x1="9" y1="19" x2="15" y2="19" strokeWidth="2" />
    {/* Diagonal cyber scan stripes */}
    <line x1="6" y1="13" x2="10" y2="7" strokeWidth="1.5" />
    <line x1="10" y1="13" x2="14" y2="7" strokeWidth="1.5" />
    <line x1="14" y1="13" x2="18" y2="7" strokeWidth="1.5" />
  </svg>
);

export const GXModsIcon = ({ color = '#ff003c', className = 'w-5 h-5' }: { color?: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {/* Microchip square with cyber pin notch traces */}
    <path d="M7 4 H17 C18.5 4 19.5 5 19.5 6.5 V17.5 C19.5 19 18.5 20 17 20 H7 C5.5 20 4.5 19 4.5 17.5 V6.5 C4.5 5 5.5 4 7 4 Z" />
    {/* Pin notches */}
    <line x1="3" y1="9" x2="4.5" y2="9" />
    <line x1="3" y1="15" x2="4.5" y2="15" />
    <line x1="19.5" y1="9" x2="21" y2="9" />
    <line x1="19.5" y1="15" x2="21" y2="15" />
    {/* Letter 'M' in the center */}
    <path d="M8.5 16 V8 L12 12.5 L15.5 8 V16" strokeWidth="2" />
  </svg>
);

export const GXGiftIcon = ({ color = '#ff003c', className = 'w-5 h-5' }: { color?: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {/* Bow */}
    <path d="M12 7 C10 4 7 4 7 6 C7 7.5 12 8 12 8 Z" />
    <path d="M12 7 C14 4 17 4 17 6 C17 7.5 12 8 12 8 Z" />
    {/* Lid */}
    <rect x="4" y="8" width="16" height="3" rx="1" />
    {/* Box */}
    <rect x="5.5" y="11" width="13" height="9" rx="1" />
    {/* Ribbon */}
    <line x1="12" y1="8" x2="12" y2="20" strokeWidth="1.8" />
  </svg>
);

export const GXSidebar: React.FC<GXSidebarProps> = ({
  onNavigate,
  accentColor = '#ff003c',
  onOpenStore,
  onOpenCleaner,
  onOpenArcade,
  onOpenSettings,
}) => {
  // Sound FX
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Active flyout drawer: 'none' | 'control' | 'cleaner' | 'rewards'
  const [activeFlyout, setActiveFlyout] = useState<'none' | 'control' | 'cleaner' | 'rewards'>('none');

  // GX Control Limiter sliders state
  const [cpuLimit, setCpuLimit] = useState<number>(75);
  const [ramLimit, setRamLimit] = useState<number>(4);
  const [networkLimit, setNetworkLimit] = useState<number>(100);
  const [liveRamUsage, setLiveRamUsage] = useState<number>(2.4);

  // Add Site Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customColor, setCustomColor] = useState(accentColor);
  const [cleanerSuccess, setCleanerSuccess] = useState(false);

  // Pinned Sites stored in localStorage
  const [pinnedSites, setPinnedSites] = useState<PinnedSite[]>(() => {
    try {
      const saved = localStorage.getItem('rbl_gx_sidebar_sites');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { id: 'roblox', title: 'Roblox', url: 'https://www.roblox.com', icon: '🧱', color: '#ff3344', isDefault: true },
      { id: 'discord', title: 'Discord', url: 'https://discord.com/app', icon: '💬', color: '#5865f2', isDefault: true },
      { id: 'twitch', title: 'Twitch', url: 'https://www.twitch.tv', icon: '🟣', color: '#a970ff', isDefault: true },
      { id: 'youtube', title: 'YouTube', url: 'https://www.youtube.com', icon: '▶️', color: '#ff0000', isDefault: true },
      { id: 'steam', title: 'Steam', url: 'https://store.steampowered.com', icon: '🎮', color: '#66c0f4', isDefault: true },
    ];
  });

  const savePinnedSites = (items: PinnedSite[]) => {
    setPinnedSites(items);
    try {
      localStorage.setItem('rbl_gx_sidebar_sites', JSON.stringify(items));
    } catch {}
  };

  const playCyberBeep = (freq = 440) => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.06);
    } catch {}
  };

  // Simulating live RAM oscillation
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveRamUsage((prev) => {
        const delta = (Math.random() - 0.5) * 0.2;
        return Math.max(1.8, Math.min(3.6, +(prev + delta).toFixed(1)));
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleAddSiteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customUrl.trim()) return;
    let url = customUrl.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('robail://')) {
      url = 'https://' + url;
    }
    const newSite: PinnedSite = {
      id: `site_${Date.now()}`,
      title: customTitle.trim(),
      url,
      color: customColor,
      icon: '🌐',
    };
    savePinnedSites([...pinnedSites, newSite]);
    setCustomTitle('');
    setCustomUrl('');
    setIsAddModalOpen(false);
    playCyberBeep(620);
  };

  const handleRemoveSite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    savePinnedSites(pinnedSites.filter((s) => s.id !== id));
    playCyberBeep(280);
  };

  const handleRunCleaner = () => {
    playCyberBeep(700);
    setCleanerSuccess(true);
    if (onOpenCleaner) onOpenCleaner();
    setTimeout(() => {
      setCleanerSuccess(false);
      setActiveFlyout('none');
    }, 1800);
  };

  // Quick preset sites to easily add with 1 click
  const quickPresets = [
    { title: 'Roblox', url: 'https://www.roblox.com', icon: '🧱', color: '#ff3344' },
    { title: 'Discord', url: 'https://discord.com/app', icon: '💬', color: '#5865f2' },
    { title: 'Twitch', url: 'https://www.twitch.tv', icon: '🟣', color: '#a970ff' },
    { title: 'YouTube', url: 'https://www.youtube.com', icon: '▶️', color: '#ff0000' },
    { title: 'Steam', url: 'https://store.steampowered.com', icon: '🎮', color: '#66c0f4' },
    { title: 'Telegram', url: 'https://web.telegram.org', icon: '✈️', color: '#24a1de' },
    { title: 'ВКонтакте', url: 'https://vk.com', icon: '🔵', color: '#0077ff' },
    { title: 'Reddit', url: 'https://www.reddit.com', icon: '🟠', color: '#ff4500' },
    { title: 'Spotify', url: 'https://open.spotify.com', icon: '🟢', color: '#1db954' },
    { title: 'Clan Wars', url: 'robail://clan', icon: '⚔️', color: '#f59e0b' },
  ];

  return (
    <>
      {/* Opera GX-Inspired Sidebar with diagonal top-left cut */}
      <aside
        className="relative w-12 sm:w-13 h-full flex flex-col items-center justify-between py-2.5 z-40 select-none bg-[#050609] border-r transition-all shrink-0"
        style={{
          borderColor: `${accentColor}40`,
          boxShadow: `2px 0 15px ${accentColor}15`,
        }}
      >
        {/* Top Diagonal Chamfer Cut Highlight */}
        <div
          className="absolute top-0 left-0 w-3 h-3 pointer-events-none"
          style={{
            background: `linear-gradient(135deg, ${accentColor} 50%, transparent 50%)`,
          }}
        />

        {/* Top Section: Our Logo + Built-in GX Tools */}
        <div className="flex flex-col items-center gap-3 w-full">
          {/* Top: Our Logo replacing Opera logo (User: "Вместо логотипа Opera поставь наш логотип") */}
          <button
            onClick={() => {
              playCyberBeep(520);
              onNavigate('robail://start');
            }}
            className="group relative p-1 rounded-full cursor-pointer transition-transform hover:scale-110"
            title="RBL GX — На главную"
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center p-1 bg-black/90 shadow-md transition-all group-hover:shadow-[0_0_12px_rgba(255,0,60,0.6)]"
              style={{
                border: `1.5px solid ${accentColor}`,
              }}
            >
              <img
                src="/rbl_gx_logo.png"
                alt="RBL GX"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            {/* Tooltip */}
            <div className="absolute left-full ml-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md bg-[#121420] border border-red-500/40 text-[11px] font-mono text-white whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
              RBL GX Главная
            </div>
          </button>

          {/* Icon 2: GX Control (Speedometer / Tachometer) */}
          <button
            onClick={() => {
              playCyberBeep(480);
              setActiveFlyout(activeFlyout === 'control' ? 'none' : 'control');
            }}
            className={`group relative p-2 rounded-xl transition-all cursor-pointer ${
              activeFlyout === 'control'
                ? 'bg-red-500/20 text-white shadow-[0_0_10px_rgba(255,0,60,0.4)]'
                : 'hover:bg-white/10 text-slate-300'
            }`}
            title="GX Control: Ограничители RAM и CPU"
          >
            <GXControlIcon color={activeFlyout === 'control' ? '#ffffff' : accentColor} />
            <div className="absolute left-full ml-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md bg-[#121420] border border-red-500/40 text-[11px] font-mono text-white whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
              GX Control (Ограничители)
            </div>
          </button>

          {/* Icon 3: GX Cleaner (Broom with dust speck) */}
          <button
            onClick={() => {
              playCyberBeep(450);
              setActiveFlyout(activeFlyout === 'cleaner' ? 'none' : 'cleaner');
            }}
            className={`group relative p-2 rounded-xl transition-all cursor-pointer ${
              activeFlyout === 'cleaner'
                ? 'bg-red-500/20 text-white shadow-[0_0_10px_rgba(255,0,60,0.4)]'
                : 'hover:bg-white/10 text-slate-300'
            }`}
            title="GX Cleaner: Очистка кэша и памяти"
          >
            <GXCleanerIcon color={activeFlyout === 'cleaner' ? '#ffffff' : accentColor} />
            <div className="absolute left-full ml-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md bg-[#121420] border border-red-500/40 text-[11px] font-mono text-white whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
              GX Cleaner (Очистка)
            </div>
          </button>

          {/* Icon 4: GX Corner (Monitor with diagonal cyber stripes) */}
          <button
            onClick={() => {
              playCyberBeep(520);
              if (onOpenArcade) onOpenArcade();
              else onNavigate('robail://arcade');
            }}
            className="group relative p-2 rounded-xl hover:bg-white/10 text-slate-300 transition-all cursor-pointer"
            title="GX Corner: Бесплатные игры и новинки"
          >
            <GXCornerIcon color={accentColor} />
            <div className="absolute left-full ml-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md bg-[#121420] border border-red-500/40 text-[11px] font-mono text-white whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
              GX Corner / Игры
            </div>
          </button>

          {/* Icon 5: GX Mods / Store ([M] in Chip frame) */}
          <button
            onClick={() => {
              playCyberBeep(550);
              if (onOpenStore) onOpenStore();
            }}
            className="group relative p-2 rounded-xl hover:bg-white/10 text-slate-300 transition-all cursor-pointer"
            title="GX Mods & Расширения"
          >
            <GXModsIcon color={accentColor} />
            <div className="absolute left-full ml-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md bg-[#121420] border border-red-500/40 text-[11px] font-mono text-white whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
              GX Моды & Магазин
            </div>
          </button>

          {/* Icon 6: Free Games / Rewards (Gift Box) */}
          <button
            onClick={() => {
              playCyberBeep(600);
              setActiveFlyout(activeFlyout === 'rewards' ? 'none' : 'rewards');
            }}
            className={`group relative p-2 rounded-xl transition-all cursor-pointer ${
              activeFlyout === 'rewards'
                ? 'bg-red-500/20 text-white shadow-[0_0_10px_rgba(255,0,60,0.4)]'
                : 'hover:bg-white/10 text-slate-300'
            }`}
            title="GX Награды и Бонусы"
          >
            <GXGiftIcon color={activeFlyout === 'rewards' ? '#ffffff' : accentColor} />
            <div className="absolute left-full ml-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md bg-[#121420] border border-red-500/40 text-[11px] font-mono text-white whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
              GX Награды & Бонусы
            </div>
          </button>

          {/* Cyber separator */}
          <div
            className="w-6 h-[1px] my-0.5 opacity-40"
            style={{ backgroundColor: accentColor }}
          />

          {/* Section: Custom Pinned Sites (User: "и сделай так, чтобы туда можно было добавлять разные сайты") */}
          <div className="flex flex-col items-center gap-2 max-h-[38vh] overflow-y-auto no-scrollbar w-full px-1">
            {pinnedSites.map((site) => (
              <div
                key={site.id}
                onClick={() => {
                  playCyberBeep(500);
                  onNavigate(site.url);
                }}
                className="group relative w-8 h-8 rounded-xl flex items-center justify-center bg-black/60 hover:bg-slate-800/80 border border-white/10 hover:border-red-500/60 transition-all cursor-pointer hover:scale-105"
                style={{
                  borderLeftColor: site.color || accentColor,
                  borderLeftWidth: '2px',
                }}
                title={site.title}
              >
                <span className="text-sm select-none">{site.icon || '🌐'}</span>

                {/* Hover Tooltip & Delete option */}
                <div className="absolute left-full ml-2.5 top-1/2 -translate-y-1/2 flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#121420] border border-white/10 text-[11px] font-mono text-white whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-auto transition-opacity z-50">
                  <span>{site.title}</span>
                  {!site.isDefault && (
                    <button
                      onClick={(e) => handleRemoveSite(site.id, e)}
                      className="text-slate-400 hover:text-red-400 p-0.5 rounded cursor-pointer transition-colors"
                      title="Удалить сайт из панели"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Interactive Add Website Button ("+") */}
            <button
              onClick={() => {
                playCyberBeep(550);
                setIsAddModalOpen(true);
              }}
              className="group relative w-8 h-8 rounded-xl flex items-center justify-center border border-dashed border-red-500/50 hover:border-red-400 hover:bg-red-500/10 text-red-400 hover:text-white transition-all cursor-pointer shadow-xs"
              title="Добавить свой сайт в боковую панель"
            >
              <Plus className="w-4 h-4" />
              <div className="absolute left-full ml-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md bg-[#121420] border border-red-500/40 text-[11px] font-mono text-white whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                + Добавить сайт
              </div>
            </button>
          </div>
        </div>

        {/* Bottom Section: Sound Toggle & Settings */}
        <div className="flex flex-col items-center gap-2 w-full pt-2 border-t border-white/10">
          <button
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playCyberBeep(520);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title={soundEnabled ? 'Игровые звуки включены' : 'Игровые звуки выключены'}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-red-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-600" />
            )}
          </button>
        </div>
      </aside>

      {/* Flyout 1: GX Control Drawer (CPU / RAM Limiter) */}
      {activeFlyout === 'control' && (
        <div className="absolute top-12 left-14 z-50 w-80 rounded-2xl bg-[#0a0d16]/98 border border-red-500/40 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.9)] backdrop-blur-2xl animate-in fade-in slide-in-from-left-2 text-slate-100 select-none">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
            <div className="flex items-center gap-2">
              <GXControlIcon color={accentColor} className="w-5 h-5" />
              <span className="font-bold text-sm tracking-wide">GX CONTROL</span>
            </div>
            <button
              onClick={() => setActiveFlyout('none')}
              className="p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* RAM Limiter */}
          <div className="mb-4 bg-black/40 p-3 rounded-xl border border-white/5">
            <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
              <span className="text-slate-300 font-bold">ОГРАНИЧИТЕЛЬ RAM</span>
              <span className="text-red-400 font-black">{ramLimit} ГБ</span>
            </div>
            <input
              type="range"
              min={1}
              max={16}
              value={ramLimit}
              onChange={(e) => setRamLimit(Number(e.target.value))}
              className="w-full accent-red-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
              <span>Текущее потребление: {liveRamUsage} ГБ</span>
              <span className="text-emerald-400">В норме</span>
            </div>
          </div>

          {/* CPU Limiter */}
          <div className="mb-4 bg-black/40 p-3 rounded-xl border border-white/5">
            <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
              <span className="text-slate-300 font-bold">ОГРАНИЧИТЕЛЬ CPU</span>
              <span className="text-red-400 font-black">{cpuLimit}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={cpuLimit}
              onChange={(e) => setCpuLimit(Number(e.target.value))}
              className="w-full accent-red-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
              <span>Максимум выделения процессора</span>
              <span className="text-amber-400">Активен</span>
            </div>
          </div>

          {/* Network Limiter */}
          <div className="bg-black/40 p-3 rounded-xl border border-white/5">
            <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
              <span className="text-slate-300 font-bold">СЕТЕВОЙ КАНАЛ</span>
              <span className="text-red-400 font-black">{networkLimit} Мбит/с</span>
            </div>
            <input
              type="range"
              min={10}
              max={1000}
              step={10}
              value={networkLimit}
              onChange={(e) => setNetworkLimit(Number(e.target.value))}
              className="w-full accent-red-500 cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Flyout 2: GX Cleaner Drawer */}
      {activeFlyout === 'cleaner' && (
        <div className="absolute top-20 left-14 z-50 w-76 rounded-2xl bg-[#0a0d16]/98 border border-red-500/40 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.9)] backdrop-blur-2xl animate-in fade-in slide-in-from-left-2 text-slate-100 select-none">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
            <div className="flex items-center gap-2">
              <GXCleanerIcon color={accentColor} className="w-5 h-5" />
              <span className="font-bold text-sm tracking-wide">GX CLEANER</span>
            </div>
            <button
              onClick={() => setActiveFlyout('none')}
              className="p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            Очищает временные файлы браузера, кэш и неиспользуемую память в 1 клик для максимального FPS в играх.
          </p>

          <div className="space-y-2 mb-4 text-xs font-mono">
            <div className="flex items-center justify-between p-2 rounded-lg bg-black/40 border border-white/5">
              <span>Кэш браузера</span>
              <span className="text-amber-400">142 МБ</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-black/40 border border-white/5">
              <span>Временная память</span>
              <span className="text-amber-400">86 МБ</span>
            </div>
          </div>

          <button
            onClick={handleRunCleaner}
            disabled={cleanerSuccess}
            className="w-full py-2.5 rounded-xl font-bold font-mono text-xs text-white transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            style={{
              backgroundColor: cleanerSuccess ? '#10b981' : accentColor,
            }}
          >
            {cleanerSuccess ? (
              <>
                <Check className="w-4 h-4" />
                <span>Очищено успешно! (+15% FPS)</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Очистить систему</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Flyout 3: GX Rewards Drawer */}
      {activeFlyout === 'rewards' && (
        <div className="absolute top-44 left-14 z-50 w-80 rounded-2xl bg-[#0a0d16]/98 border border-red-500/40 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.9)] backdrop-blur-2xl animate-in fade-in slide-in-from-left-2 text-slate-100 select-none">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
            <div className="flex items-center gap-2">
              <GXGiftIcon color={accentColor} className="w-5 h-5" />
              <span className="font-bold text-sm tracking-wide">GX НАГРАДЫ</span>
            </div>
            <button
              onClick={() => setActiveFlyout('none')}
              className="p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 mb-3">
            <div className="p-3 rounded-xl bg-black/40 border border-red-500/30 flex items-center gap-3">
              <span className="text-2xl">🎁</span>
              <div>
                <div className="font-bold text-xs text-white">Бонус RBL GX 2026</div>
                <div className="text-[10px] text-slate-400">Автономный лаунчер без лагов Microsoft Store</div>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center gap-3">
              <span className="text-2xl">⚔️</span>
              <div>
                <div className="font-bold text-xs text-white">Клан Астра</div>
                <div className="text-[10px] text-slate-400">Доступны ежедневные награды в битве кланов</div>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              setActiveFlyout('none');
              onNavigate('robail://clan');
            }}
            className="w-full py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Перейти в Клановые Войны
          </button>
        </div>
      )}

      {/* Add Custom Website Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0c0f18] border border-red-500/50 p-6 shadow-2xl animate-in fade-in zoom-in-95 text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-red-400" />
                <h3 className="text-base font-bold text-white">Добавить сайт в боковую панель GX</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick 1-click Preset Chips */}
            <div className="mb-5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Быстрый выбор (игры и сервисы):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {quickPresets.map((p) => (
                  <button
                    key={p.title}
                    type="button"
                    onClick={() => {
                      setCustomTitle(p.title);
                      setCustomUrl(p.url);
                      setCustomColor(p.color);
                      playCyberBeep(520);
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/50 hover:bg-slate-800 border border-white/10 hover:border-red-500/50 text-xs font-medium text-slate-200 transition-all cursor-pointer"
                  >
                    <span>{p.icon}</span>
                    <span>{p.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleAddSiteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Название сайта
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Например: Roblox, YouTube, Discord"
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-slate-700 focus:border-red-500 text-sm outline-none text-white font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Адрес сайта (URL)
                </label>
                <input
                  type="text"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-slate-700 focus:border-red-500 text-sm outline-none text-white font-mono"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold text-white shadow-lg shadow-red-900/50 cursor-pointer"
                >
                  Добавить сайт
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
