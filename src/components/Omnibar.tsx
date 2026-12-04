import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Lock,
  LockOpen,
  ArrowRightCircle,
  ShieldAlert,
  ShieldCheck,
  X,
  ExternalLink,
  Trash2,
  AlertTriangle,
  Flame,
  Sparkles,
  MoreVertical,
  Download,
  Mic,
  Camera,
  AppWindow,
  ShoppingBag,
  Shield,
  Search,
} from 'lucide-react';
import { Tab } from '../types/browser';
import { formatUrlForDisplay } from '../utils/browserUtils';
import { OmegaAssistant } from './OmegaAssistant';
import { BrowserSettingsMenu } from './BrowserSettingsMenu';
import {
  SearchEngine,
  SuggestionItem,
  getInstantGuess,
  fetchSearchSuggestions,
} from '../utils/searchSuggestions';


interface OmnibarProps {
  activeTab: Tab;
  onNavigate: (url: string) => void;
  onBack: () => void;
  onForward: () => void;
  onReload: () => void;
  onHome: () => void;
  onDeleteCurrentSite?: () => void;
  onOpenQuarantineList?: () => void;
  quarantinedCount?: number;
  theme?: 'dark' | 'light';
  onToggleTheme?: (theme: 'dark' | 'light') => void;
  assistantEnabled?: boolean;
  onToggleAssistant?: (enabled: boolean) => void;
  onClearData?: () => void;
  isInstalled?: boolean;
  onOpenInstall?: () => void;
  onResetInstall?: () => void;
  onOpenStore?: () => void;
  onOpenSecurityModal?: () => void;
  uBlockInstalled?: boolean;
  uBlockBlockedCount?: number;
  onToggleUBlockPopup?: () => void;
  isUBlockPopupOpen?: boolean;
  gamingModActive?: boolean;
  gamingColor?: string;
}

export const Omnibar: React.FC<OmnibarProps> = ({
  activeTab,
  onNavigate,
  onBack,
  onForward,
  onReload,
  onHome,
  onDeleteCurrentSite,
  onOpenQuarantineList,
  quarantinedCount = 0,
  theme = 'dark',
  onToggleTheme,
  assistantEnabled = true,
  onToggleAssistant,
  onClearData,
  isInstalled = false,
  onOpenInstall,
  onResetInstall,
  onOpenStore,
  onOpenSecurityModal,
  uBlockInstalled = false,
  uBlockBlockedCount = 0,
  onToggleUBlockPopup,
  isUBlockPopupOpen = false,
  gamingModActive = false,
  gamingColor = '#ff003c',
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isSecurityOpen, setIsSecurityOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [micRequestStatus, setMicRequestStatus] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Predictive search guessing & suggestions in Omnibar
  const [omnibarGuess, setOmnibarGuess] = useState<{ text: string; message: string } | null>(null);
  const [omnibarSuggestions, setOmnibarSuggestions] = useState<SuggestionItem[]>([]);
  const [isOmnibarThinking, setIsOmnibarThinking] = useState(false);
  const [omnibarSelectedIndex, setOmnibarSelectedIndex] = useState<number>(-1);

  // Active engine from localStorage or default
  const getActiveEngine = (): SearchEngine => {
    try {
      const saved = localStorage.getItem('robail_startpage_engine');
      if (saved === 'google' || saved === 'duckduckgo' || saved === 'robail') {
        return saved as SearchEngine;
      }
    } catch {}
    return 'duckduckgo';
  };

  const handleRequestSiteMic = async () => {
    setMicRequestStatus('Отправляю запрос...');
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
        setMicRequestStatus('Доступ к микрофону разрешён!');
        setTimeout(() => setMicRequestStatus(null), 3000);
      } else {
        setMicRequestStatus('getUserMedia не поддерживается');
      }
    } catch (e: any) {
      setMicRequestStatus('Доступ отклонён браузером');
      setTimeout(() => setMicRequestStatus(null), 3500);
    }
  };

  const isLight = theme === 'light';

  // If assistant was turned off in settings, make sure open state is reset
  useEffect(() => {
    if (!assistantEnabled && isAssistantOpen) {
      setIsAssistantOpen(false);
    }
  }, [assistantEnabled, isAssistantOpen]);

  // Auto-open Omega if launched with #omega, ?omega, or via installer event
  useEffect(() => {
    if (!assistantEnabled) return;

    const checkHashAndSearch = () => {
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();
      if (hash.includes('omega') || search.includes('omega') || search.includes('assistant')) {
        setIsAssistantOpen(true);
      }
    };

    checkHashAndSearch();
    window.addEventListener('hashchange', checkHashAndSearch);

    const handleOpenOmegaEvent = () => {
      setIsAssistantOpen(true);
    };
    window.addEventListener('robail-open-omega', handleOpenOmegaEvent);

    return () => {
      window.removeEventListener('hashchange', checkHashAndSearch);
      window.removeEventListener('robail-open-omega', handleOpenOmegaEvent);
    };
  }, [assistantEnabled]);

  // Sync input value with current tab URL
  useEffect(() => {
    if (!isFocused) {
      setInputValue(formatUrlForDisplay(activeTab.url));
      setOmnibarGuess(null);
      setOmnibarSuggestions([]);
    }
  }, [activeTab.url, isFocused]);

  // Fetch search suggestions when focused and typing
  useEffect(() => {
    if (!isFocused) {
      setOmnibarGuess(null);
      setOmnibarSuggestions([]);
      return;
    }

    const trimmed = inputValue.trim();
    // Don't show search suggestions if it's already an active full URL with scheme
    if (
      !trimmed ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('robail://')
    ) {
      setOmnibarGuess(null);
      setOmnibarSuggestions([]);
      return;
    }

    const isSmartGuessActive = typeof window !== 'undefined'
      ? localStorage.getItem('robail_smart_guess_enabled') !== 'false'
      : true;

    const engine = getActiveEngine();
    const instant = getInstantGuess(trimmed, engine);
    if (isSmartGuessActive && instant.guess && instant.message) {
      setOmnibarGuess({ text: instant.guess, message: instant.message });
    } else {
      setOmnibarGuess(null);
    }
    setOmnibarSuggestions(instant.items);
    setIsOmnibarThinking(true);

    const timer = setTimeout(async () => {
      try {
        const live = await fetchSearchSuggestions(trimmed, engine);
        if (live.query.toLowerCase() === inputValue.trim().toLowerCase()) {
          if (isSmartGuessActive && live.guess && live.guessMessage) {
            setOmnibarGuess({ text: live.guess, message: live.guessMessage });
          }
          if (live.items && live.items.length > 0) {
            setOmnibarSuggestions(live.items);
          }
        }
      } catch {}
      setIsOmnibarThinking(false);
    }, 120);

    return () => clearTimeout(timer);
  }, [inputValue, isFocused]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setIsFocused(false);

    // If an item was selected from the list via arrow keys
    if (omnibarSelectedIndex >= 0 && omnibarSuggestions[omnibarSelectedIndex]) {
      onNavigate(omnibarSuggestions[omnibarSelectedIndex].text);
    } else {
      onNavigate(trimmed);
    }
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (omnibarSuggestions.length > 0) {
        setOmnibarSelectedIndex((prev) => (prev < omnibarSuggestions.length - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (omnibarSuggestions.length > 0) {
        setOmnibarSelectedIndex((prev) => (prev > 0 ? prev - 1 : omnibarSuggestions.length - 1));
      }
    } else if (e.key === 'Tab') {
      const candidate =
        omnibarSelectedIndex >= 0 && omnibarSuggestions[omnibarSelectedIndex]
          ? omnibarSuggestions[omnibarSelectedIndex].text
          : omnibarGuess?.text;
      if (candidate) {
        e.preventDefault();
        setInputValue(candidate);
        setOmnibarSelectedIndex(-1);
      }
    } else if (e.key === 'Escape') {
      setIsFocused(false);
      setInputValue(formatUrlForDisplay(activeTab.url));
      inputRef.current?.blur();
    }
  };


  const isSecure = activeTab.security.isSecure;
  const isDangerous = activeTab.security.isDangerous || Boolean(activeTab.security.threatType);
  const isWebPage = Boolean(
    activeTab.url && activeTab.url !== 'robail://start' && !activeTab.url.startsWith('robail://')
  );

  return (
    <div
      className={`h-10 border-b px-3 flex items-center justify-between gap-2 select-none z-40 relative transition-colors ${
        gamingModActive
          ? 'bg-[#08090e] text-slate-100 shadow-md'
          : isLight
          ? 'bg-white border-slate-200 text-slate-800'
          : 'bg-[#0b101d] border-[#162238] text-slate-100'
      }`}
      style={{
        borderBottomColor: gamingModActive ? `${gamingColor}40` : undefined,
      }}
    >
      {/* Navigation Controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={onBack}
          disabled={activeTab.historyIndex <= 0}
          title="Назад"
          className={`p-1.5 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer ${
            isLight
              ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          onClick={onForward}
          disabled={activeTab.historyIndex >= activeTab.history.length - 1}
          title="Вперёд"
          className={`p-1.5 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer ${
            isLight
              ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          onClick={onReload}
          title="Обновить страницу"
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
            activeTab.isLoading ? 'animate-spin text-amber-500' : ''
          } ${
            isLight
              ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <RotateCw className="w-4 h-4" />
        </button>
        <button
          onClick={onHome}
          title="Главная"
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
            isLight
              ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Home className="w-4 h-4" />
        </button>
      </div>

      {/* Address Bar with Dynamic Lock in the Corner */}
      <form onSubmit={handleSubmit} className="flex-1 max-w-4xl relative">
        <div
          className={`h-8 w-full rounded-lg border transition-all flex items-center px-3 gap-2 ${
            gamingModActive
              ? isFocused
                ? 'bg-[#090b11] shadow-lg'
                : 'bg-[#06070c] hover:border-slate-700'
              : isLight
              ? isFocused
                ? 'bg-white border-amber-500 ring-2 ring-amber-400/20'
                : isDangerous
                ? 'bg-rose-50 border-rose-400 ring-1 ring-rose-400/30'
                : isSecure
                ? 'bg-slate-100 border-slate-200 hover:border-slate-300'
                : 'bg-rose-50/50 border-rose-400/80 hover:border-rose-400'
              : isFocused
              ? 'bg-slate-950 border-amber-400 ring-2 ring-amber-400/20'
              : isDangerous
              ? 'bg-rose-950/20 border-rose-500 ring-1 ring-rose-500/40'
              : isSecure
              ? 'bg-slate-950 border-slate-800 hover:border-slate-700'
              : 'bg-slate-950 border-rose-500/80 hover:border-rose-400'
          }`}
          style={{
            borderColor: gamingModActive
              ? isFocused
                ? gamingColor
                : `${gamingColor}30`
              : undefined,
            boxShadow: gamingModActive && isFocused ? `0 0 12px ${gamingColor}35` : undefined,
          }}
        >
          {/* Dynamic Corner Lock Indicator (Closed = Secure / Open = Insecure) */}
          <button
            type="button"
            onClick={() => setIsSecurityOpen(!isSecurityOpen)}
            title={activeTab.security.statusText}
            className={`flex items-center gap-1.5 py-0.5 px-1.5 rounded-md transition-colors flex-shrink-0 cursor-pointer ${
              isSecure
                ? 'text-emerald-500 hover:bg-emerald-500/10'
                : 'text-rose-500 hover:bg-rose-500/10 bg-rose-500/10'
            }`}
          >
            {isSecure ? (
              <Lock className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <LockOpen className="w-3.5 h-3.5 text-rose-500 animate-bounce" />
            )}
            <span className="text-[10px] font-mono font-medium hidden md:inline">
              {isSecure ? 'Замок закрыт' : 'Замок открыт ⚠'}
            </span>
          </button>

          <div className="relative flex-1 flex items-center h-full">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => {
                // Short timeout to allow clicking dropdown items
                setTimeout(() => setIsFocused(false), 200);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Введите поисковый запрос или URL..."
              className={`w-full bg-transparent text-xs font-mono outline-none select-text z-10 ${
                isLight
                  ? 'text-slate-900 placeholder-slate-400'
                  : 'text-slate-200 placeholder-slate-500'
              }`}
            />

            {/* Ghost Inline Autocomplete Suffix in Omnibar */}
            {isFocused &&
              omnibarGuess &&
              typeof omnibarGuess.text === 'string' &&
              inputValue.trim().length > 0 &&
              omnibarGuess.text.toLowerCase().startsWith(inputValue.trim().toLowerCase()) &&
              inputValue.trim().length < omnibarGuess.text.length && (
                <div className="absolute inset-0 flex items-center pointer-events-none text-xs font-mono z-0 select-none overflow-hidden">
                  <span className="opacity-0 whitespace-pre">{inputValue}</span>
                  <span className="text-slate-400/60 whitespace-pre">
                    {omnibarGuess.text.slice(inputValue.length)}
                  </span>
                </div>
              )}
          </div>

          {inputValue && (
            <button
              type="button"
              onClick={() => {
                setInputValue('');
                inputRef.current?.focus();
              }}
              className={`p-1 rounded-md transition-colors cursor-pointer z-10 ${
                isLight
                  ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-200'
                  : 'text-slate-500 hover:text-white hover:bg-slate-800'
              }`}
            >
              <X className="w-3 h-3" />
            </button>
          )}

          <button
            type="submit"
            className="p-1 rounded-md text-amber-500 hover:bg-amber-500/10 transition-colors cursor-pointer z-10"
            title="Перейти"
          >
            <ArrowRightCircle className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Omnibar Corner Predictive Guess Badge */}
        {isFocused && omnibarGuess && inputValue.trim() && (
          <div
            onMouseDown={(e) => {
              e.preventDefault();
              setInputValue(omnibarGuess.text);
              setIsFocused(false);
              onNavigate(omnibarGuess.text);
            }}
            className={`absolute -bottom-7 right-2 z-50 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shadow-xl backdrop-blur-xl cursor-pointer transition-all border animate-in fade-in select-none group ${
              gamingModActive
                ? 'bg-[#18111d]/95 text-red-200 border-red-500/50 hover:bg-[#28152c]'
                : isLight
                ? 'bg-white/95 text-sky-800 border-sky-400/60 hover:bg-sky-50 shadow-slate-300'
                : 'bg-[#0a1426]/95 text-sky-200 border-sky-500/50 hover:bg-[#10203f]'
            }`}
            title="Нажмите для перехода (или клавиша Tab)"
          >
            <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
            <span className="font-normal opacity-80">
              {getActiveEngine() === 'google'
                ? 'Google: '
                : getActiveEngine() === 'duckduckgo'
                ? 'DuckDuckGo: '
                : 'Robail AI: '}
            </span>
            <span className="font-bold underline decoration-amber-400/60 underline-offset-2">
              {omnibarGuess.text}
            </span>
            <span className="ml-1 text-[9px] font-mono px-1 py-0.2 rounded bg-white/10 text-white/80">
              Tab ⇥
            </span>
          </div>
        )}

        {/* Omnibar Suggestions Dropdown List */}
        {isFocused && omnibarSuggestions.length > 0 && inputValue.trim() && (
          <div
            className={`absolute top-full mt-1.5 left-0 right-0 z-50 rounded-xl shadow-2xl border p-1.5 backdrop-blur-xl animate-in fade-in zoom-in-95 ${
              gamingModActive
                ? 'bg-[#0f111a]/98 border-red-500/40 text-slate-100'
                : isLight
                ? 'bg-white/98 border-slate-200 text-slate-800 shadow-slate-400/30'
                : 'bg-[#090f1d]/98 border-sky-500/40 text-slate-100 shadow-black/80'
            }`}
          >
            <div className="space-y-0.5">
              {omnibarSuggestions.slice(0, 5).map((item, idx) => {
                const isSelected = omnibarSelectedIndex === idx;
                return (
                  <div
                    key={`${item.text}_${idx}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setInputValue(item.text);
                      setIsFocused(false);
                      onNavigate(item.text);
                    }}
                    onMouseEnter={() => setOmnibarSelectedIndex(idx)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                      isSelected
                        ? gamingModActive
                          ? 'bg-red-500/20 text-white font-bold border border-red-500/40'
                          : 'bg-sky-500/20 text-sky-200 font-bold border border-sky-500/40'
                        : isLight
                        ? 'hover:bg-slate-100 text-slate-700'
                        : 'hover:bg-white/5 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {item.isTopGuess ? (
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      ) : (
                        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <span className="truncate">
                        <span className="font-bold text-sky-400">{item.text.slice(0, inputValue.length)}</span>
                        <span>{item.text.slice(inputValue.length)}</span>
                      </span>
                    </div>

                    {item.category && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-slate-400">
                        {item.category}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}


        {/* Security Info Popover */}
        {isSecurityOpen && (
          <div
            className={`absolute top-10 left-0 w-80 rounded-xl p-4 shadow-2xl z-50 text-xs animate-in fade-in zoom-in-95 duration-150 border ${
              isLight
                ? 'bg-white border-slate-200 text-slate-800 ring-1 ring-slate-900/5'
                : 'bg-slate-900 border-slate-750 text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800 mb-3">
              <div className="flex items-center gap-2">
                {isSecure ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                )}
                <span className="font-bold text-xs">
                  {isSecure ? 'Безопасное соединение' : 'Небезопасное подключение'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsSecurityOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2 text-[11px] mb-3">
              <div className="flex justify-between">
                <span className="text-slate-400">Статус:</span>
                <span className={isSecure ? 'text-emerald-500 font-semibold' : 'text-rose-500 font-bold'}>
                  {activeTab.security.statusText}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Хост:</span>
                <span className="font-mono text-slate-600 dark:text-slate-300">
                  {activeTab.security.hostname || 'start'}
                </span>
              </div>
              {activeTab.security.certificateIssuer && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Сертификат:</span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {activeTab.security.certificateIssuer}
                  </span>
                </div>
              )}
              {activeTab.security.encryption && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Шифрование:</span>
                  <span className="text-slate-600 dark:text-slate-300 font-mono">
                    {activeTab.security.encryption}
                  </span>
                </div>
              )}
            </div>

            {/* Media & Device Permissions (Microphone & Camera for Omegle/WebRTC) */}
            <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 mb-3 space-y-1.5 text-slate-200">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-purple-400" />
                  <span>Микрофон (WebRTC/Omegle):</span>
                </span>
                <span className="text-emerald-400 font-semibold text-[10px]">Разрешено</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-sky-400" />
                  <span>Камера (WebRTC/Omegle):</span>
                </span>
                <span className="text-emerald-400 font-semibold text-[10px]">Разрешено</span>
              </div>

              <button
                type="button"
                onClick={handleRequestSiteMic}
                className="w-full mt-1.5 py-1.5 px-2 rounded-lg bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 text-purple-200 text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title="Отправить системный запрос доступа к микрофону в браузере"
              >
                <Mic className="w-3 h-3 text-purple-300" />
                <span>{micRequestStatus || 'Послать доступ к микрофону 🎙️'}</span>
              </button>
            </div>

            {/* User action: Declare unsafe and delete site */}
            {isWebPage && onDeleteCurrentSite && (
              <button
                type="button"
                onClick={() => {
                  setIsSecurityOpen(false);
                  onDeleteCurrentSite();
                }}
                className="w-full py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md mb-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Удалить этот сайт (Небезопасный)</span>
              </button>
            )}

            <div className="text-center mb-2.5">
              <span className={`text-[10px] font-semibold ${isSecure ? 'text-emerald-500' : 'text-rose-500'}`}>
                {isSecure ? '✓ Защищенный безопасный домен' : '⚠ Небезопасный ресурс — замок открыт'}
              </span>
            </div>

            {/* User Request: Button "Подробнее о защите" */}
            <button
              type="button"
              onClick={() => {
                setIsSecurityOpen(false);
                if (onOpenSecurityModal) onOpenSecurityModal();
              }}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 hover:from-emerald-500 hover:to-sky-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-950/40 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
            >
              <ShieldCheck className="w-4 h-4 text-white" />
              <span>Подробнее о защите 🛡️</span>
            </button>
          </div>
        )}
      </form>

      {/* Right Controls: Install Button + Assistant + Security Actions + Three Dots Settings */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {/* "Установить" Button: Prominent when not installed, accessible for reinstall when installed */}
        {!isInstalled ? (
          <button
            type="button"
            onClick={onOpenInstall}
            title="Установить Robail Browser v26.0 как приложение на компьютер"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all shadow-sm border cursor-pointer animate-in fade-in duration-200 ${
              isLight
                ? 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-900 ring-1 ring-amber-400/20'
                : 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-500/40 text-amber-300 hover:text-white ring-1 ring-amber-400/20'
            }`}
          >
            <AppWindow className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span className="hidden sm:inline">Установить приложение</span>
            <span className="px-1 py-0.2 rounded text-[9px] font-mono font-bold bg-amber-500 text-black">
              v26.0
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenInstall}
            title="Robail Browser v26.0 установлено (нажмите для настроек приложения)"
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors border cursor-pointer ${
              isLight
                ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-800'
                : 'bg-emerald-950/30 hover:bg-emerald-900/40 border-emerald-700/40 text-emerald-300'
            }`}
          >
            <AppWindow className="w-3 h-3 text-emerald-400" />
            <span className="hidden md:inline text-[10px]">Приложение v26.0</span>
          </button>
        )}

        {/* Robail Shield AdBlock Extension Button */}
        {uBlockInstalled && (
          <button
            type="button"
            onClick={onToggleUBlockPopup}
            title={`Robail Shield AdBlock — Заблокировано рекламы: ${uBlockBlockedCount}`}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
              isUBlockPopupOpen
                ? 'bg-rose-950/80 border-rose-500 text-rose-200 ring-2 ring-rose-500/40 shadow-xs shadow-rose-900/40'
                : isLight
                ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-700'
                : 'bg-slate-900/90 hover:bg-rose-950/30 border-slate-800 hover:border-rose-500/40 text-slate-300 hover:text-rose-300'
            }`}
          >
            <div className="w-4 h-4 rounded bg-rose-600 flex items-center justify-center text-white text-[9px] font-black shadow-xs">
              RS
            </div>
            <span className="hidden sm:inline text-[11px] font-mono font-bold text-rose-400">
              {uBlockBlockedCount}
            </span>
          </button>
        )}

        {/* Discreet AI Assistant Button: shown ONLY if assistantEnabled is true */}
        {assistantEnabled && (
          <button
            type="button"
            onClick={() => setIsAssistantOpen(!isAssistantOpen)}
            title="Голосовой и текстовый ассистент Астра v14.0"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all border cursor-pointer ${
              isAssistantOpen
                ? isLight
                  ? 'bg-purple-100 border-purple-400 text-purple-900 ring-1 ring-purple-300'
                  : 'bg-purple-950/70 border-purple-500/50 text-purple-200 ring-1 ring-purple-500/30'
                : isLight
                ? 'bg-slate-100 hover:bg-purple-50 border-slate-200 hover:border-purple-300 text-slate-700 hover:text-purple-700'
                : 'bg-slate-900/90 hover:bg-slate-850 border-slate-800 hover:border-purple-500/30 text-slate-400 hover:text-purple-300'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            <Sparkles className="w-3.5 h-3.5 text-purple-500" />
            <span className="font-medium text-[11px] hidden sm:inline">
              Астра
            </span>
          </button>
        )}

        {isWebPage && onDeleteCurrentSite && (
          <button
            onClick={onDeleteCurrentSite}
            title="Говорю то, что этот сайт небезопасный — удалить сайт и заблокировать!"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer ${
              isDangerous
                ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse ring-2 ring-rose-400/40'
                : isLight
                ? 'bg-slate-100 hover:bg-rose-600 text-slate-700 hover:text-white border border-slate-200 hover:border-rose-500'
                : 'bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white border border-slate-700 hover:border-rose-500'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500 group-hover:text-white" />
            <span className="hidden sm:inline">
              {isDangerous ? 'Удалить опасный сайт' : 'Сайт небезопасный: Удалить'}
            </span>
          </button>
        )}

        {/* Quarantined sites registry button */}
        {onOpenQuarantineList && (
          <button
            onClick={onOpenQuarantineList}
            title="Список удалённых небезопасных сайтов (Вирусы и пиратство)"
            className={`flex items-center gap-1 p-1.5 rounded-lg transition-colors cursor-pointer ${
              isLight
                ? 'text-slate-600 hover:text-amber-600 hover:bg-slate-100'
                : 'text-slate-400 hover:text-amber-400 hover:bg-slate-800'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            {quarantinedCount > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.2 bg-rose-500/20 text-rose-500 rounded-full border border-rose-500/40">
                {quarantinedCount}
              </span>
            )}
          </button>
        )}

        {/* Three Dots Browser Settings Button: "три точки в той самой полоске" */}
        <button
          type="button"
          data-settings-trigger="true"
          onClick={() => setIsSettingsOpen(!isSettingsOpen)}
          title="Настройки браузера (тема, ассистент Астра, Магазин Rabadail, версии)"
          className={`p-1.5 rounded-lg transition-all flex items-center justify-center cursor-pointer border ${
            isSettingsOpen
              ? isLight
                ? 'bg-amber-100 border-amber-300 text-amber-900 ring-2 ring-amber-400/30'
                : 'bg-slate-800 border-amber-400/50 text-amber-400 ring-2 ring-amber-400/30'
              : isLight
              ? 'bg-slate-100 hover:bg-slate-200 border-slate-250 text-slate-700 hover:text-slate-900'
              : 'bg-slate-900/90 hover:bg-slate-800 border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white'
          }`}
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      {/* Browser Settings Dropdown Menu (Three Dots) */}
      <BrowserSettingsMenu
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        theme={theme}
        onToggleTheme={onToggleTheme || (() => {})}
        assistantEnabled={assistantEnabled}
        onToggleAssistant={(enabled) => {
          if (onToggleAssistant) onToggleAssistant(enabled);
          if (!enabled) setIsAssistantOpen(false);
        }}
        onOpenQuarantine={onOpenQuarantineList}
        onClearData={onClearData}
        onOpenStore={onOpenStore}
        uBlockInstalled={uBlockInstalled}
        gamingModActive={gamingModActive}
      />

      {/* Astra AI Assistant Popover */}
      {assistantEnabled && (
        <OmegaAssistant
          isOpen={isAssistantOpen}
          onClose={() => setIsAssistantOpen(false)}
          activeTab={activeTab}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
};
