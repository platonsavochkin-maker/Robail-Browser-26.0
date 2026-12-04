import React, { useState } from 'react';
import {
  X,
  Shield,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  RotateCcw,
  Plus,
  Sliders,
  Sparkles,
  Zap,
  EyeOff,
  Globe,
  Bot,
  Lock,
  FastForward,
  Search,
  Check,
  ExternalLink,
} from 'lucide-react';
import { AdvancedSecuritySettings } from '../types/browser';

interface FeaturesSafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Auto delete unsafe
  autoDeleteUnsafe: boolean;
  onToggleAutoDeleteUnsafe: (enabled: boolean) => void;
  // Advanced security settings (Anti-Phishing, .RU block, Anti-Google telemetry, Strict HTTPS)
  securitySettings: AdvancedSecuritySettings;
  onUpdateSecuritySettings: (settings: AdvancedSecuritySettings) => void;
  // Assistant enabled
  assistantEnabled: boolean;
  onToggleAssistant: (enabled: boolean) => void;
  // Smart search guesses in corner
  smartGuessEnabled: boolean;
  onToggleSmartGuess: (enabled: boolean) => void;
  // Turbo YouTube
  turboYouTubeEnabled: boolean;
  onToggleTurboYouTube: (enabled: boolean) => void;
  // Robail Shield AdBlock
  uBlockEnabled: boolean;
  onToggleUBlock: (enabled: boolean) => void;
  // SponsorBlock
  sponsorBlockEnabled: boolean;
  onToggleSponsorBlock: (enabled: boolean) => void;
  // Quarantined domains
  quarantinedDomains: string[];
  onAddQuarantine: (domain: string) => void;
  onRemoveQuarantine: (domain: string) => void;
  theme?: 'dark' | 'light';
  gamingModActive?: boolean;
}

export const FeaturesSafetyModal: React.FC<FeaturesSafetyModalProps> = ({
  isOpen,
  onClose,
  autoDeleteUnsafe,
  onToggleAutoDeleteUnsafe,
  securitySettings,
  onUpdateSecuritySettings,
  assistantEnabled,
  onToggleAssistant,
  smartGuessEnabled,
  onToggleSmartGuess,
  turboYouTubeEnabled,
  onToggleTurboYouTube,
  uBlockEnabled,
  onToggleUBlock,
  sponsorBlockEnabled,
  onToggleSponsorBlock,
  quarantinedDomains,
  onAddQuarantine,
  onRemoveQuarantine,
  theme = 'dark',
  gamingModActive = false,
}) => {
  const [activeTab, setActiveTab] = useState<'features' | 'quarantine'>('features');
  const [newDomainInput, setNewDomainInput] = useState('');
  const [filterQuery, setFilterQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleAddDomainSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDomainInput.trim().toLowerCase().replace(/^\.+|\.+$/g, '');
    if (!trimmed) return;
    onAddQuarantine(trimmed);
    setNewDomainInput('');
    showToast(`Сайт ${trimmed} занесён в чёрный список`);
  };

  interface FeatureItem {
    id: string;
    title: string;
    description: string;
    category: 'Безопасность' | 'Поиск' | 'Медиа' | 'ИИ';
    enabled: boolean;
    onToggle: () => void;
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
    badge?: string;
  }

  const features: FeatureItem[] = [
    {
      id: 'auto_delete_unsafe',
      title: 'Автоматическое удаление опасных сайтов',
      description: 'Мгновенно закрывать вкладку и заносить в чёрный список пиратские сайты и ресурсы с вирусами.',
      category: 'Безопасность',
      enabled: autoDeleteUnsafe,
      onToggle: () => {
        onToggleAutoDeleteUnsafe(!autoDeleteUnsafe);
        showToast(
          !autoDeleteUnsafe
            ? 'Авто-удаление опасных сайтов включено'
            : 'Авто-удаление опасных сайтов выключено'
        );
      },
      icon: Trash2,
      accentColor: 'text-rose-500 bg-rose-500/10 border-rose-500/30',
      badge: 'Анти-вирус',
    },
    {
      id: 'block_ru_domains',
      title: 'Защита от доменов .RU, .SU, .РФ',
      description: 'Блокировать и изолировать подключение к сайтам в национальных доменах зоны .RU для предотвращения отслеживания.',
      category: 'Безопасность',
      enabled: securitySettings.blockRuDomainsEnabled,
      onToggle: () => {
        const next = !securitySettings.blockRuDomainsEnabled;
        onUpdateSecuritySettings({
          ...securitySettings,
          blockRuDomainsEnabled: next,
        });
        showToast(next ? 'Защита от доменов .RU включена' : 'Защита от доменов .RU выключена');
      },
      icon: Globe,
      accentColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      badge: 'Изоляция доменов',
    },
    {
      id: 'anti_phishing',
      title: 'Защита от фишинговых сайтов',
      description: 'Останавливать мошеннические сайты, кражу аккаунтов Roblox, Steam, Discord, Google и поддельные формы авторизации.',
      category: 'Безопасность',
      enabled: securitySettings.antiPhishingEnabled,
      onToggle: () => {
        const next = !securitySettings.antiPhishingEnabled;
        onUpdateSecuritySettings({
          ...securitySettings,
          antiPhishingEnabled: next,
        });
        showToast(next ? 'Анти-фишинг защита включена' : 'Анти-фишинг защита выключена');
      },
      icon: ShieldAlert,
      accentColor: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
      badge: 'Anti-Phishing',
    },
    {
      id: 'anti_google_telemetry',
      title: 'Защита от передачи данных в Google',
      description: 'Вырезать трекеры и параметры отслеживания (gclid, utm_*, _ga, _gl) из ссылок и блокировать сбор телеметрии.',
      category: 'Безопасность',
      enabled: securitySettings.antiGoogleTelemetryEnabled,
      onToggle: () => {
        const next = !securitySettings.antiGoogleTelemetryEnabled;
        onUpdateSecuritySettings({
          ...securitySettings,
          antiGoogleTelemetryEnabled: next,
        });
        showToast(next ? 'Анти-телеметрия Google включена' : 'Анти-телеметрия Google выключена');
      },
      icon: EyeOff,
      accentColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
      badge: 'Анти-слежка',
    },
    {
      id: 'strict_https',
      title: 'Строгий режим только HTTPS (Strict HTTPS)',
      description: 'Запретить загрузку незашифрованных HTTP-страниц и открытых небезопасных каналов связи.',
      category: 'Безопасность',
      enabled: securitySettings.strictHttpsOnly,
      onToggle: () => {
        const next = !securitySettings.strictHttpsOnly;
        onUpdateSecuritySettings({
          ...securitySettings,
          strictHttpsOnly: next,
        });
        showToast(next ? 'Строгий HTTPS режим включён' : 'Строгий HTTPS режим выключен');
      },
      icon: Lock,
      accentColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      badge: 'Шифрование SSL',
    },
    {
      id: 'smart_guesses',
      title: 'Умный подсказчик поиска в уголке («Вы хотите найти...»)',
      description: 'При вводе текста в поисковую строку угадывать намерения пользователя в зависимости от выбранного поисковика.',
      category: 'Поиск',
      enabled: smartGuessEnabled,
      onToggle: () => {
        onToggleSmartGuess(!smartGuessEnabled);
        showToast(!smartGuessEnabled ? 'Умные подсказки поиска включены' : 'Умные подсказки поиска отключены');
      },
      icon: Sparkles,
      accentColor: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
      badge: 'Предиктивный ввод',
    },
    {
      id: 'omega_assistant',
      title: 'ИИ-ассистент Астра v14.0 (Голос & Чат)',
      description: 'Официальный голосовой ассистент браузера: быстрый запуск сайтов, голосовые ответы, прогноз погоды и справка.',
      category: 'ИИ',
      enabled: assistantEnabled,
      onToggle: () => {
        onToggleAssistant(!assistantEnabled);
        showToast(!assistantEnabled ? 'Астра v14.0 включена' : 'Астра v14.0 отключена');
      },
      icon: Bot,
      accentColor: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
      badge: 'Голос & ШИ',
    },
    {
      id: 'turbo_youtube',
      title: 'Turbo YouTube Режим (Мгновенное воспроизведение)',
      description: 'Использовать высокоскоростной плеер YouTube с технологией обхода замедлений и буферизации.',
      category: 'Медиа',
      enabled: turboYouTubeEnabled,
      onToggle: () => {
        onToggleTurboYouTube(!turboYouTubeEnabled);
        showToast(!turboYouTubeEnabled ? 'Turbo YouTube включён' : 'Turbo YouTube выключен (режим прокси)');
      },
      icon: Zap,
      accentColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      badge: 'Без зависаний',
    },
    {
      id: 'ublock_shield',
      title: 'Блокировщик рекламы Robail Shield',
      description: 'Блокировать навязчивые баннеры, рекламные врезки, трекеры и всплывающие окна на всех сайтах.',
      category: 'Безопасность',
      enabled: uBlockEnabled,
      onToggle: () => {
        onToggleUBlock(!uBlockEnabled);
        showToast(!uBlockEnabled ? 'Блокировка рекламы включена' : 'Блокировка рекламы выключена');
      },
      icon: ShieldCheck,
      accentColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      badge: 'Robail Shield',
    },
    {
      id: 'sponsor_block',
      title: 'SponsorBlock (Пропуск спонсорских интеграций)',
      description: 'Автоматически пропускать коммерческие интеграции и спонсорские блоки внутри YouTube видео.',
      category: 'Медиа',
      enabled: sponsorBlockEnabled,
      onToggle: () => {
        onToggleSponsorBlock(!sponsorBlockEnabled);
        showToast(!sponsorBlockEnabled ? 'SponsorBlock активирован' : 'SponsorBlock отключён');
      },
      icon: FastForward,
      accentColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
      badge: 'SponsorBlock',
    },
  ];

  const filteredFeatures = filterQuery
    ? features.filter(
        (f) =>
          f.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
          f.description.toLowerCase().includes(filterQuery.toLowerCase()) ||
          f.category.toLowerCase().includes(filterQuery.toLowerCase())
      )
    : features;

  const enabledCount = features.filter((f) => f.enabled).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 select-none animate-in fade-in duration-200 overflow-y-auto">
      <div
        className={`w-full max-w-2xl rounded-3xl shadow-2xl border overflow-hidden flex flex-col my-auto max-h-[92vh] ${
          gamingModActive
            ? 'bg-[#090b10] border-red-500/40 text-slate-100 ring-1 ring-red-500/30'
            : theme === 'light'
            ? 'bg-white border-slate-200 text-slate-800'
            : 'bg-slate-900 border-slate-750 text-slate-100 ring-1 ring-amber-500/20'
        }`}
      >
        {/* Header */}
        <div
          className={`px-6 py-4 flex items-center justify-between border-b ${
            gamingModActive
              ? 'bg-[#0d0e15] border-red-950/60'
              : theme === 'light'
              ? 'bg-slate-50 border-slate-200'
              : 'bg-slate-950/80 border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-md ${
                gamingModActive
                  ? 'bg-red-600/20 text-red-400 border border-red-500/40 shadow-red-600/20'
                  : 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-amber-500/20'
              }`}
            >
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base">
                  Управление функциями и безопасностью
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  {enabledCount} из {features.length} активно
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Включайте или отключайте любые модули, фильтры и защиту браузера Robail v26.0
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Закрыть окно (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toast alert message */}
        {toastMessage && (
          <div className="px-6 py-2 bg-emerald-950/90 border-b border-emerald-700/60 text-xs text-emerald-200 flex items-center gap-2 animate-in fade-in duration-150">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Tab Switcher & Search Bar */}
        <div className="px-6 py-3 border-b border-slate-800 bg-slate-950/50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 gap-1">
            <button
              onClick={() => setActiveTab('features')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'features'
                  ? 'bg-amber-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Функции браузера ({features.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('quarantine')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'quarantine'
                  ? 'bg-rose-600 text-white shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Список заблокированных ({quarantinedDomains.length})</span>
            </button>
          </div>

          {activeTab === 'features' && (
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Поиск функции..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-500"
              />
            </div>
          )}
        </div>

        {/* Tab 1: Features Toggles List */}
        {activeTab === 'features' && (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Доступные переключатели функций:</span>
              <span className="text-slate-500 font-normal">
                Нажмите на галочку для включения / отключения
              </span>
            </div>

            <div className="space-y-2.5">
              {filteredFeatures.map((item) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={item.id}
                    onClick={item.onToggle}
                    className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 sm:gap-4 select-none ${
                      item.enabled
                        ? 'bg-slate-950/70 border-amber-500/30 hover:border-amber-500/60 ring-1 ring-amber-500/20'
                        : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${item.accentColor}`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-xs sm:text-sm font-bold ${
                              item.enabled ? 'text-white' : 'text-slate-400'
                            }`}
                          >
                            {item.title}
                          </span>
                          {item.badge && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-slate-800 border border-slate-700 text-slate-300">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed max-w-lg">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {/* Interactive Checkbox / Switch Button */}
                    <div className="flex items-center gap-2 shrink-0 pt-0.5">
                      <div
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                          item.enabled
                            ? 'bg-emerald-500 border-emerald-400 text-black shadow-md shadow-emerald-500/30'
                            : 'bg-slate-900 border-slate-700 text-transparent'
                        }`}
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                      <span
                        className={`text-xs font-bold hidden sm:inline-block w-18 text-right font-mono ${
                          item.enabled ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {item.enabled ? 'ВКЛ' : 'ВЫКЛ'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Quarantined Domains List & Add Custom Domain */}
        {activeTab === 'quarantine' && (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {/* Quick explanation banner */}
            <div className="p-3.5 rounded-2xl bg-rose-950/30 border border-rose-500/30 flex items-start gap-3 text-xs text-rose-200">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold text-rose-300">
                  Реестр персонально заблокированных сайтов
                </span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Все адреса из этого списка мгновенно изолируются при попытке перехода. Вы можете добавить сюда любой нежелательный ресурс или вернуть сайт обратно, нажав «Восстановить».
                </p>
              </div>
            </div>

            {/* Add Custom Domain Form */}
            <form onSubmit={handleAddDomainSubmit} className="flex gap-2">
              <input
                type="text"
                value={newDomainInput}
                onChange={(e) => setNewDomainInput(e.target.value)}
                placeholder="Ввести адрес сайта для блокировки (например, badsite.com)..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-rose-500"
              />
              <button
                type="submit"
                disabled={!newDomainInput.trim()}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Заблокировать</span>
              </button>
            </form>

            {/* Blocked Domains List */}
            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Заблокированные адреса ({quarantinedDomains.length}):
              </span>

              {quarantinedDomains.length === 0 ? (
                <div className="py-8 px-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
                  <p className="text-xs font-semibold text-slate-200">
                    Список блокировок чист
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
                    Вы можете заблокировать любой сайт с помощью формы выше или нажать кнопку с иконкой мусорного бака в адресной строке.
                  </p>
                </div>
              ) : (
                <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
                  {quarantinedDomains.map((dom) => (
                    <div
                      key={dom}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-850 text-xs font-mono"
                    >
                      <div className="flex items-center gap-2.5">
                        <Trash2 className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span className="text-rose-300 font-semibold">{dom}</span>
                      </div>
                      <button
                        onClick={() => {
                          onRemoveQuarantine(dom);
                          showToast(`Сайт ${dom} восстановлен и разблокирован`);
                        }}
                        className="text-slate-400 hover:text-white px-2.5 py-1 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 transition-colors text-xs font-sans font-medium cursor-pointer"
                        title="Разблокировать и восстановить сайт"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Восстановить</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div
          className={`px-6 py-3.5 flex items-center justify-between border-t ${
            gamingModActive
              ? 'bg-[#0d0e15] border-red-950/60'
              : theme === 'light'
              ? 'bg-slate-50 border-slate-200'
              : 'bg-slate-950/80 border-slate-800'
          }`}
        >
          <div className="text-[11px] text-slate-500 font-mono">
            Robail Shield v26.0 • Модульная безопасность
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                // Enable all features
                onToggleAutoDeleteUnsafe(true);
                onUpdateSecuritySettings({
                  ...securitySettings,
                  antiPhishingEnabled: true,
                  blockRuDomainsEnabled: true,
                  antiGoogleTelemetryEnabled: true,
                  strictHttpsOnly: true,
                });
                onToggleSmartGuess(true);
                onToggleTurboYouTube(true);
                onToggleUBlock(true);
                onToggleSponsorBlock(true);
                showToast('Все модули защиты и функции активированы! 🛡️');
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
            >
              Включить всё
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-black transition-colors cursor-pointer shadow-md"
            >
              Готово ✓
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
