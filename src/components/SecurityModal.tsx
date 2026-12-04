import React, { useState } from 'react';
import {
  X,
  Lock,
  ShieldCheck,
  ShieldAlert,
  Shield,
  EyeOff,
  Globe,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  RefreshCw,
  Plus,
  Trash2,
  Sparkles,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { DomainSecurity, AdvancedSecuritySettings } from '../types/browser';
import { isRuDomain } from '../utils/browserUtils';

interface SecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  security: DomainSecurity;
  blockedAdsCount: number;
  settings: AdvancedSecuritySettings;
  onUpdateSettings: (newSettings: AdvancedSecuritySettings) => void;
  onUnblockCurrentDomain?: () => void;
}

export const SecurityModal: React.FC<SecurityModalProps> = ({
  isOpen,
  onClose,
  url,
  security,
  blockedAdsCount,
  settings,
  onUpdateSettings,
  onUnblockCurrentDomain,
}) => {
  const [newWhitelistDomain, setNewWhitelistDomain] = useState('');
  const [activeTab, setActiveTab] = useState<'modules' | 'whitelist' | 'site'>('modules');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  let hostname = 'robail://start';
  try {
    if (!url.startsWith('robail://')) {
      hostname = new URL(url).hostname;
    }
  } catch {}

  const isCurrentRu = isRuDomain(hostname);
  const isWhitelisted = settings.whitelist?.includes(hostname.toLowerCase());

  const handleToggle = (key: keyof AdvancedSecuritySettings) => {
    const nextVal = !settings[key];
    const updated = {
      ...settings,
      [key]: nextVal,
    };
    onUpdateSettings(updated);
    showToast(nextVal ? 'Защита активирована ✓' : 'Модуль отключён ⚠');
  };

  const handleSetMaxSecurity = () => {
    const maxSettings: AdvancedSecuritySettings = {
      ...settings,
      antiPhishingEnabled: true,
      blockRuDomainsEnabled: true,
      antiGoogleTelemetryEnabled: true,
      autoQuarantineMalware: true,
      strictHttpsOnly: true,
    };
    onUpdateSettings(maxSettings);
    showToast('Включён режим максимальной защиты Robail Shield!');
  };

  const handleAddWhitelist = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newWhitelistDomain.toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').trim();
    if (!clean) return;
    if (settings.whitelist?.includes(clean)) {
      showToast('Домен уже есть в списке исключений');
      return;
    }
    const updated = {
      ...settings,
      whitelist: [...(settings.whitelist || []), clean],
    };
    onUpdateSettings(updated);
    setNewWhitelistDomain('');
    showToast(`Домен ${clean} добавлен в список исключений`);
  };

  const handleRemoveWhitelist = (domainToRemove: string) => {
    const updated = {
      ...settings,
      whitelist: (settings.whitelist || []).filter((d) => d !== domainToRemove),
    };
    onUpdateSettings(updated);
    showToast(`Домен ${domainToRemove} удалён из исключений`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 select-none animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-750 rounded-2xl shadow-2xl overflow-hidden flex flex-col ring-1 ring-emerald-500/25 max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-white">Центр Безопасности Robail</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Robail Shield v26.0
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Полный контроль защиты, приватности и безопасности всех пользователей
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Закрыть настройки безопасности (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs in Modal */}
        <div className="px-5 py-2.5 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between gap-2 overflow-x-auto text-xs">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('modules')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                activeTab === 'modules'
                  ? 'bg-emerald-600 text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              🛡️ Модули защиты (3 главных)
            </button>
            <button
              onClick={() => setActiveTab('site')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                activeTab === 'site'
                  ? 'bg-emerald-600 text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              🔒 Текущий сайт
            </button>
            <button
              onClick={() => setActiveTab('whitelist')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                activeTab === 'whitelist'
                  ? 'bg-emerald-600 text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              📝 Белый список ({settings.whitelist?.length || 0})
            </button>
          </div>

          <button
            onClick={handleSetMaxSecurity}
            className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            title="Включить все защитные модули на максимум"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Максимальная защита</span>
          </button>
        </div>

        {/* Notification Toast if present */}
        {toastMessage && (
          <div className="px-4 py-2 bg-emerald-950/90 border-b border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{toastMessage}</span>
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="text-emerald-400 hover:text-white text-xs"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-300">
          {activeTab === 'modules' && (
            <div className="space-y-3.5">
              <div className="text-[11px] text-slate-400 leading-relaxed">
                Настройте ключевые модули фильтрации и защиты браузера Robail. Все изменения применяются мгновенно ко всем вкладкам и страницам.
              </div>

              {/* MODULE 1: Защита от фишинговых сайтов */}
              <div
                className={`p-4 rounded-xl border transition-all ${
                  settings.antiPhishingEnabled
                    ? 'bg-gradient-to-r from-emerald-950/30 via-slate-900 to-slate-900 border-emerald-500/40 ring-1 ring-emerald-500/20'
                    : 'bg-slate-950/60 border-slate-800 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-xl shrink-0 ${
                        settings.antiPhishingEnabled
                          ? 'bg-emerald-600/30 text-emerald-400 border border-emerald-500/40'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">1. Защита от фишинговых сайтов</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                            settings.antiPhishingEnabled
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {settings.antiPhishingEnabled ? 'АКТИВНО' : 'ОТКЛЮЧЕНО'}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                        Непрерывно сканирует вводимые адреса на поддельные формы авторизации, фишинг аккаунтов Roblox, Steam, банков и клонированные домены (тайпосквоттинг).
                      </p>
                      <div className="mt-2 text-[10px] text-emerald-400/90 font-mono">
                        ✓ Блокировка поддельных ссылок • Эвристический анализ безопасности • Защита паролей
                      </div>
                    </div>
                  </div>

                  {/* Toggle Button */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.antiPhishingEnabled}
                    onClick={() => handleToggle('antiPhishingEnabled')}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                      settings.antiPhishingEnabled ? 'bg-emerald-600' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        settings.antiPhishingEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* MODULE 2: Защита от доменов .ru */}
              <div
                className={`p-4 rounded-xl border transition-all ${
                  settings.blockRuDomainsEnabled
                    ? 'bg-gradient-to-r from-teal-950/30 via-slate-900 to-slate-900 border-teal-500/40 ring-1 ring-teal-500/20'
                    : 'bg-slate-950/60 border-slate-800 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-xl shrink-0 ${
                        settings.blockRuDomainsEnabled
                          ? 'bg-teal-600/30 text-teal-400 border border-teal-500/40'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">2. Защита от доменов .ru</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                            settings.blockRuDomainsEnabled
                              ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                              : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {settings.blockRuDomainsEnabled ? 'АКТИВНО' : 'ОТКЛЮЧЕНО'}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                        Блокирует или изолирует переходы на сайты с национальными доменами <strong>.ru, .su, .рф</strong>. Предотвращает нежелательный сбор геолокации и сетевое отслеживание.
                      </p>
                      <div className="mt-2 text-[10px] text-teal-400/90 font-mono">
                        ✓ Блокировка серверов .ru/.su • Изоляция в песочнице • Индивидуальные исключения в белом списке
                      </div>
                    </div>
                  </div>

                  {/* Toggle Button */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.blockRuDomainsEnabled}
                    onClick={() => handleToggle('blockRuDomainsEnabled')}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                      settings.blockRuDomainsEnabled ? 'bg-teal-600' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        settings.blockRuDomainsEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* MODULE 3: Защита от передачи данных Google */}
              <div
                className={`p-4 rounded-xl border transition-all ${
                  settings.antiGoogleTelemetryEnabled
                    ? 'bg-gradient-to-r from-sky-950/30 via-slate-900 to-slate-900 border-sky-500/40 ring-1 ring-sky-500/20'
                    : 'bg-slate-950/60 border-slate-800 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-xl shrink-0 ${
                        settings.antiGoogleTelemetryEnabled
                          ? 'bg-sky-600/30 text-sky-400 border border-sky-500/40'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      <EyeOff className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">3. Защита от передачи данных Google</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                            settings.antiGoogleTelemetryEnabled
                              ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                              : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {settings.antiGoogleTelemetryEnabled ? 'АКТИВНО' : 'ОТКЛЮЧЕНО'}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                        Не даёт сервисам Google собирать историю браузера и профили пользователей. Вырезает скрытые трекинг-метки (gclid, utm_*, _ga, _gl) и блокирует телеметрию Google Analytics и Tag Manager.
                      </p>
                      <div className="mt-2 text-[10px] text-sky-400/90 font-mono">
                        ✓ Вырезание GCLID/UTM • Блокировка Google Analytics маяков • Полная анонимность поисковых запросов
                      </div>
                    </div>
                  </div>

                  {/* Toggle Button */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.antiGoogleTelemetryEnabled}
                    onClick={() => handleToggle('antiGoogleTelemetryEnabled')}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                      settings.antiGoogleTelemetryEnabled ? 'bg-sky-600' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        settings.antiGoogleTelemetryEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Extra Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <label className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700 transition-colors">
                  <div>
                    <div className="font-semibold text-xs text-slate-200">Изоляция вредоносного ПО</div>
                    <div className="text-[10px] text-slate-500">Автоматически блокирует трояны и вирусы</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoQuarantineMalware}
                    onChange={() => handleToggle('autoQuarantineMalware')}
                    className="accent-emerald-500 w-4 h-4 cursor-pointer"
                  />
                </label>

                <label className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700 transition-colors">
                  <div>
                    <div className="font-semibold text-xs text-slate-200">Режим HTTPS-Only</div>
                    <div className="text-[10px] text-slate-500">Предупреждать при небезопасном HTTP</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.strictHttpsOnly}
                    onChange={() => handleToggle('strictHttpsOnly')}
                    className="accent-emerald-500 w-4 h-4 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'site' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Подключённый хост:</span>
                  <span className="font-mono font-bold text-white text-xs">{hostname}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Статус безопасности:</span>
                  <span
                    className={`font-semibold text-xs flex items-center gap-1 ${
                      security.isDangerous
                        ? 'text-rose-400'
                        : security.isSecure
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {security.statusText}
                  </span>
                </div>
                {security.reason && (
                  <p className="text-[11px] text-slate-400 bg-slate-900 p-2 rounded-lg border border-slate-800/80 leading-relaxed">
                    {security.reason}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-500 mb-0.5">Шифрование канала:</div>
                  <div className="font-mono text-emerald-400 font-medium">
                    {security.encryption || 'TLS 1.3 (AES_256_GCM)'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-500 mb-0.5">Заблокировано рекламы/трекеров:</div>
                  <div className="font-mono text-purple-400 font-bold">{blockedAdsCount} шт.</div>
                </div>
              </div>

              {isCurrentRu && (
                <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/40 text-amber-200 text-xs flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Этот сайт относится к доменной зоне .RU</span>
                  </div>
                  {isWhitelisted ? (
                    <span className="text-[11px] font-bold text-emerald-400">В белом списке ✓</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const updated = {
                          ...settings,
                          whitelist: [...(settings.whitelist || []), hostname.toLowerCase()],
                        };
                        onUpdateSettings(updated);
                        if (onUnblockCurrentDomain) onUnblockCurrentDomain();
                        showToast(`Домен ${hostname} добавлен в список разрешённых`);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] cursor-pointer transition-colors"
                    >
                      Разрешить сайт
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'whitelist' && (
            <div className="space-y-3.5">
              <div className="text-[11px] text-slate-400 leading-relaxed">
                Сайты в белом списке исключений не блокируются фильтрами .ru доменов и антифишингом.
              </div>

              <form onSubmit={handleAddWhitelist} className="flex gap-2">
                <input
                  type="text"
                  value={newWhitelistDomain}
                  onChange={(e) => setNewWhitelistDomain(e.target.value)}
                  placeholder="Например: example.ru или sub.domain.com"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-500 font-mono"
                />
                <button
                  type="submit"
                  disabled={!newWhitelistDomain.trim()}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Добавить</span>
                </button>
              </form>

              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {(!settings.whitelist || settings.whitelist.length === 0) ? (
                  <div className="p-4 text-center text-slate-500 text-xs italic bg-slate-950/40 rounded-xl border border-slate-850">
                    Список исключений пуст. Все сайты защищаются правилами Robail Shield.
                  </div>
                ) : (
                  settings.whitelist.map((domain) => (
                    <div
                      key={domain}
                      className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <span className="font-mono text-slate-200">{domain}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveWhitelist(domain)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition-colors cursor-pointer"
                        title="Удалить из белого списка"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs">
          <div className="text-[11px] text-slate-500 font-mono">
            Robail Shield Engine v26.0 • Изоляция & Приватность
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
          >
            Применить и закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
